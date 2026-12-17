// Общее для админ-панели (admin.html): проверка пароля и работа с файлами в GitHub.
// Каталог хранится в репозитории, поэтому каждая публикация — это коммит, после которого
// Cloudflare Pages сам пересобирает сайт (около минуты).
// Переменные окружения: ADMIN_PASSWORD, GITHUB_TOKEN (fine-grained, доступ Contents: Read and write
// только к этому репозиторию), необязательно GITHUB_REPO и GITHUB_BRANCH.
export const CATALOG_PATH = "data/catalog.json";
const PHOTO_RE = /^img\/(products|home)\/[a-z0-9_-]{1,60}\.(jpg|jpeg|png|webp)$/;
export const isPhotoPath = (p) => typeof p === "string" && PHOTO_RE.test(p);

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// null — пароль верный, иначе готовый ответ с ошибкой.
export async function checkAuth(request, env) {
  if (!env.ADMIN_PASSWORD || !env.GITHUB_TOKEN) return json({ error: "admin not configured" }, 501);
  const got = (request.headers.get("Authorization") || "").replace(/^Bearer /, "");
  // Сравниваем хеши, чтобы время ответа не зависело от совпадения символов.
  if (got && (await sha256(got)) === (await sha256(env.ADMIN_PASSWORD))) return null;
  await new Promise((r) => setTimeout(r, 1000)); // притормаживаем подбор пароля
  return json({ error: "wrong password" }, 401);
}

export function github(env) {
  const repo = env.GITHUB_REPO || "sinevd275-svg/NewReposit";
  const branch = env.GITHUB_BRANCH || "claude/teremok-shop";
  const call = async (method, path, body) => {
    const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "teremok-admin",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = new Error(`GitHub ${r.status}: ${data.message || ""}`);
      e.status = r.status;
      throw e;
    }
    return data;
  };
  return { repo, branch, call };
}

// Текущий каталог из ветки и sha его файла (по нему ловим одновременные правки).
export async function readCatalog(gh) {
  const f = await gh.call("GET", `contents/${CATALOG_PATH}?ref=${encodeURIComponent(gh.branch)}`);
  const bytes = Uint8Array.from(atob(f.content.replace(/\n/g, "")), (c) => c.charCodeAt(0));
  return { catalog: JSON.parse(new TextDecoder().decode(bytes)), sha: f.sha };
}

// Один коммит со всеми изменениями: files = [{ path, content, encoding }] или { path, delete: true }.
export async function commitFiles(gh, files, message) {
  const ref = await gh.call("GET", `git/ref/heads/${gh.branch}`);
  const head = ref.object.sha;
  const commit = await gh.call("GET", `git/commits/${head}`);
  const tree = [];
  for (const f of files) {
    if (f.delete) { tree.push({ path: f.path, mode: "100644", type: "blob", sha: null }); continue; }
    const blob = await gh.call("POST", "git/blobs", { content: f.content, encoding: f.encoding || "utf-8" });
    tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const newTree = await gh.call("POST", "git/trees", { base_tree: commit.tree.sha, tree });
  const c = await gh.call("POST", "git/commits", { message, tree: newTree.sha, parents: [head] });
  await gh.call("PATCH", `git/refs/heads/${gh.branch}`, { sha: c.sha, force: false });
  return c.sha;
}
