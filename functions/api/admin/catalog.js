// GET  /api/admin/catalog — свежий каталог из GitHub (для админ-панели).
// POST /api/admin/catalog — публикует правки одним коммитом.
// Принимаем только то, что хозяйка правит в админке: товары (добавление, удаление, названия,
// раздел, цены, акции, «новинка», фото), минимальный заказ, зоны доставки, объявление об акции и юр. данные владельца.
// Остальные поля каталога (категории, IVA, интервалы доставки и т. п.) не трогаем, поэтому правки, сделанные в коде параллельно, не затираются.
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

const LANGS = ["es", "en", "ru", "uk"];
const ID_RE = /^[a-z0-9_-]{1,40}$/;
const PREFIX_RE = /^\d{2,5}$/;
const str = (v, n) => String(v ?? "").trim().slice(0, n);

// Названия на 4 языках: русский и испанский обязательны, английский и украинский берём из них, если пусто.
function names(v, what) {
  const n = {};
  for (const l of LANGS) n[l] = str(v?.[l], 120);
  if (!n.ru || !n.es) throw new Error(`name ru/es required ${what}`);
  n.en ||= n.es;
  n.uk ||= n.ru;
  return n;
}

function applyChanges(catalog, ch) {
  const catById = Object.fromEntries(catalog.categories.map((c) => [c.id, c]));
  const top = (id) => { let c = catById[id]; while (c && c.parent) c = catById[c.parent]; return c; };

  // Удаление товаров.
  const remove = new Set(ch.remove || []);
  catalog.products = catalog.products.filter((p) => !remove.has(p.id));

  // Новые товары: пустая заготовка, всё остальное заполнится ниже из ch.products.
  const byId = Object.fromEntries(catalog.products.map((p) => [p.id, p]));
  for (const id of ch.add || []) {
    if (!ID_RE.test(id) || byId[id]) throw new Error(`bad new id ${id}`);
    if (!ch.products?.[id]?.info) throw new Error(`no info for ${id}`);
    byId[id] = { id };
    catalog.products.unshift(byId[id]);
  }

  for (const [id, c] of Object.entries(ch.products || {})) {
    const p = byId[id];
    if (!p) throw new Error(`unknown product ${id}`);
    if (c.info) {
      const i = c.info;
      if (!catById[i.cat]) throw new Error(`bad category ${id}`);
      const fresh = {
        id, cat: i.cat, brand: str(i.brand, 60), emoji: str(i.emoji, 8) || top(i.cat)?.icon || "🛒",
        price: p.price, unit: i.unit === "kg" ? "kg" : "pcs", pack: str(i.pack, 40), name: names(i.name, id),
      };
      if (!fresh.brand) delete fresh.brand;
      if (!fresh.pack) delete fresh.pack;
      // Алкоголь — всегда 18+, как в остальном разделе.
      if (top(i.cat)?.id === "alcohol" || i.adult) fresh.adult = true; else delete p.adult;
      for (const k of ["cat", "brand", "emoji", "unit", "pack", "name"]) delete p[k];
      Object.assign(p, fresh);
    }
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
  for (const p of catalog.products) if (p.price == null) throw new Error(`no price ${p.id}`);

  const d = ch.delivery;
  if (d) {
    if (d.minOrder != null) {
      if (!cents(d.minOrder, 100000)) throw new Error("bad minOrder");
      catalog.delivery.minOrder = d.minOrder;
    }
    if (d.zones) {
      if (!Array.isArray(d.zones) || !d.zones.length || d.zones.length > 30) throw new Error("bad zones");
      const old = Object.fromEntries(catalog.delivery.zones.map((z) => [z.id, z]));
      const seen = new Set();
      catalog.delivery.zones = d.zones.map((z) => {
        if (!ID_RE.test(z.id) || seen.has(z.id)) throw new Error(`bad zone id ${z.id}`);
        seen.add(z.id);
        if (!cents(z.fee, 10000) || !cents(z.freeFrom, 100000)) throw new Error(`bad zone ${z.id}`);
        const pre = [...new Set((z.postalPrefixes || []).map((x) => str(x, 5)))];
        if (!pre.length || pre.length > 200 || !pre.every((x) => PREFIX_RE.test(x))) throw new Error(`bad postal codes ${z.id}`);
        return { ...(old[z.id] || {}), id: z.id, name: names(z.name, z.id), postalPrefixes: pre, fee: z.fee, freeFrom: z.freeFrom };
      });
    }
  }
  if (ch.homePhotos) {
    // Картинки карточек «Наш ассортимент» на главной: { id раздела из config.js: путь или null }.
    const hp = { ...(catalog.homePhotos || {}) };
    for (const [k, v] of Object.entries(ch.homePhotos)) {
      if (!ID_RE.test(k)) throw new Error(`bad home card ${k}`);
      if (v == null || v === "") delete hp[k];
      else if (isPhotoPath(v)) hp[k] = v;
      else throw new Error(`bad home photo ${k}`);
    }
    if (Object.keys(hp).length) catalog.homePhotos = hp; else delete catalog.homePhotos;
  }
  if (ch.legal) {
    // Данные владельца для юридических страниц (legal.html).
    const lim = { holder: 150, nif: 20, domicile: 200, email: 120, phone: 40, registry: 300 };
    const out = {};
    for (const [k, n] of Object.entries(lim)) {
      const v = str(ch.legal[k], n);
      if (v) out[k] = v;
    }
    if (out.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email)) throw new Error("bad legal email");
    out.updated = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
    catalog.legal = out;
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
  const photosOf = (c) => [...c.products.map((p) => p.photo), ...Object.values(c.homePhotos || {})].filter(isPhotoPath);
  const oldPhotos = new Set(photosOf(catalog));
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
  for (const ph of Object.values(catalog.homePhotos || {}))
    if (!oldPhotos.has(ph) && !uploaded.has(ph)) throw new Error(`photo missing ${ph}`);
  // Старые фото, которые больше нигде не используются, удаляем из репозитория.
  const used = new Set(photosOf(catalog));
  const unused = [...oldPhotos].filter((p) => !used.has(p) && !uploaded.has(p));
  if (unused.length) {
    const existing = [];
    for (const dir of new Set(unused.map((p) => p.slice(0, p.lastIndexOf("/"))))) {
      try { existing.push(...(await gh.call("GET", `contents/${dir}?ref=${encodeURIComponent(gh.branch)}`)).map((f) => f.path)); } catch (e) {}
    }
    for (const p of unused) if (existing.includes(p)) files.push({ path: p, delete: true });
  }
  files.push({ path: CATALOG_PATH, content: JSON.stringify(catalog, null, 2) + "\n" });
  return files;
}
