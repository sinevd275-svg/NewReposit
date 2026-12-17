// GET  /api/admin/catalog — свежий каталог из GitHub (для админ-панели).
// POST /api/admin/catalog — публикует правки одним коммитом.
// Принимаем только то, что хозяйка правит в админке: цены, акции, «новинка», фото,
// минимальный заказ, стоимость доставки и объявление об акции. Остальные поля каталога
// не трогаем, поэтому правки, сделанные в коде параллельно, не затираются.
import { checkAuth, json, github, readCatalog, commitFiles, isPhotoPath, CATALOG_PATH } from "../../_admin.js";

export async function onRequestGet({ request, env }) {
  const denied = await checkAuth(request, env);
  if (denied) return denied;
  try {
    const { catalog } = await readCatalog(github(env));
    return json({ catalog });
  } catch (e) {
    return json({ error: e.message }, 502);
  }
}

const cents = (v, max = 1e6) => Number.isInteger(v) && v >= 0 && v <= max;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PHOTO = 1.5 * 1024 * 1024; // в base64, после сжатия в браузере фото ~100–300 КБ

function applyChanges(catalog, ch) {
  const byId = Object.fromEntries(catalog.products.map((p) => [p.id, p]));
  for (const [id, c] of Object.entries(ch.products || {})) {
    const p = byId[id];
    if (!p) throw new Error(`unknown product ${id}`);
    if (!cents(c.price) || c.price < 1) throw new Error(`bad price ${id}`);
    p.price = c.price;
    if (c.oldPrice != null) {
      if (!cents(c.oldPrice) || c.oldPrice <= c.price) throw new Error(`bad sale ${id}`);
      p.oldPrice = c.oldPrice;
    } else delete p.oldPrice;
    if (p.oldPrice && c.saleUntil) {
      if (!DATE_RE.test(c.saleUntil)) throw new Error(`bad date ${id}`);
      p.saleUntil = c.saleUntil;
    } else delete p.saleUntil;
    if (c.new) p.new = true; else delete p.new;
    if (c.photo) {
      if (!isPhotoPath(c.photo)) throw new Error(`bad photo ${id}`);
      p.photo = c.photo;
    } else delete p.photo;
  }
  const d = ch.delivery;
  if (d) {
    if (d.minOrder != null) {
      if (!cents(d.minOrder, 100000)) throw new Error("bad minOrder");
      catalog.delivery.minOrder = d.minOrder;
    }
    for (const z of catalog.delivery.zones) {
      const c = d.zones?.[z.id];
      if (!c) continue;
      if (!cents(c.fee, 10000) || !cents(c.freeFrom, 100000)) throw new Error(`bad zone ${z.id}`);
      z.fee = c.fee;
      z.freeFrom = c.freeFrom;
    }
  }
  if ("promo" in ch) {
    const pr = ch.promo;
    const text = {};
    for (const l of ["es", "en", "ru", "uk"]) {
      const s = String(pr?.text?.[l] || "").trim().slice(0, 300);
      if (s) text[l] = s;
    }
    if (!Object.keys(text).length) delete catalog.promo;
    else {
      if (pr.until && !DATE_RE.test(pr.until)) throw new Error("bad promo date");
      catalog.promo = { text, ...(pr.until ? { until: pr.until } : {}) };
    }
  }
}

export async function onRequestPost({ request, env }) {
  const denied = await checkAuth(request, env);
  if (denied) return denied;
  let ch;
  try { ch = await request.json(); } catch (e) { return json({ error: "bad json" }, 400); }

  const gh = github(env);
  try {
    // Если ветка ушла вперёд между чтением и записью, перечитываем и пробуем снова.
    for (let attempt = 0; ; attempt++) {
      const { catalog } = await readCatalog(gh);
      let files;
      try { files = await buildFiles(gh, catalog, ch); } catch (e) { return json({ error: e.message }, 400); }
      try {
        const sha = await commitFiles(gh, files, "Админка: правки каталога");
        return json({ ok: true, commit: sha, catalog });
      } catch (e) {
        if (e.status !== 422 || attempt >= 2) throw e;
      }
    }
  } catch (e) {
    return json({ error: e.message }, 502);
  }
}

async function buildFiles(gh, catalog, ch) {
  const oldPhotos = new Set(catalog.products.map((p) => p.photo).filter(isPhotoPath));
  applyChanges(catalog, ch);
  const files = [];
  const uploaded = new Set();
  for (const ph of ch.photos || []) {
    if (!isPhotoPath(ph.path) || typeof ph.data !== "string" || ph.data.length > MAX_PHOTO) throw new Error("bad photo upload");
    files.push({ path: ph.path, content: ph.data, encoding: "base64" });
    uploaded.add(ph.path);
  }
  for (const p of catalog.products)
    if (isPhotoPath(p.photo) && !oldPhotos.has(p.photo) && !uploaded.has(p.photo)) throw new Error(`photo missing ${p.photo}`);
  // Старые фото, которые больше нигде не используются, удаляем из репозитория.
  const used = new Set(catalog.products.map((p) => p.photo));
  const unused = [...oldPhotos].filter((p) => !used.has(p) && !uploaded.has(p));
  if (unused.length) {
    let existing = [];
    try { existing = (await gh.call("GET", `contents/img/products?ref=${encodeURIComponent(gh.branch)}`)).map((f) => f.path); } catch (e) {}
    for (const p of unused) if (existing.includes(p)) files.push({ path: p, delete: true });
  }
  files.push({ path: CATALOG_PATH, content: JSON.stringify(catalog, null, 2) + "\n" });
  return files;
}
