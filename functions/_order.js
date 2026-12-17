// Общая логика заказа для серверных функций (Cloudflare Pages Functions).
// Цены всегда пересчитываются здесь, по data/catalog.json — данным из браузера не доверяем.
import catalog from "../data/catalog.json";

const byId = Object.fromEntries(catalog.products.map((p) => [p.id, p]));
const catById = Object.fromEntries(catalog.categories.map((c) => [c.id, c]));

// Ставка IVA товара: у товара → у категории или её родителя → по умолчанию. Цены уже включают IVA.
export function ivaRate(p) {
  if (p.iva != null) return p.iva;
  for (let c = catById[p.cat]; c; c = catById[c.parent]) if (c.iva != null) return c.iva;
  return catalog.ivaDefault ?? 21;
}
// Акция с датой окончания (saleUntil, включительно, по времени Испании): после неё — обычная цена.
const madridToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
function current(p) {
  if (!p || !p.oldPrice || !p.saleUntil || madridToday() <= p.saleUntil) return p;
  const { oldPrice, saleUntil, ...rest } = p;
  return { ...rest, price: oldPrice };
}

export const deliveryIva = () => catalog.delivery.iva ?? 21;
// IVA, входящий в сумму с налогом (в центах).
export const ivaPart = (gross, rate) => gross - Math.round(gross / (1 + rate / 100));
function ivaBreakdown(items, fee) {
  const m = {};
  for (const i of items) { const r = ivaRate(i.p); m[r] = (m[r] || 0) + ivaPart(i.sum, r); }
  if (fee) { const r = deliveryIva(); m[r] = (m[r] || 0) + ivaPart(fee, r); }
  return Object.keys(m).map(Number).sort((a, b) => a - b).map((r) => ({ rate: r, amount: m[r] }));
}

export function buildOrder(body) {
  const lang = ["es", "en", "ru", "uk"].includes(body.lang) ? body.lang : "es";
  const items = [];
  for (const it of body.items || []) {
    const p = current(byId[it.id]);
    const qty = Number(it.qty);
    if (!p || !(qty > 0) || qty > 100) continue;
    const step = p.unit === "kg" ? 0.25 : 1;
    const q = Math.round(qty / step) * step;
    if (q <= 0) continue;
    items.push({ p, qty: q, sum: Math.round(p.price * q) });
  }
  if (!items.length) throw new Error("empty cart");
  if (items.some((i) => i.p.adult) && body.adultConfirmed !== true) throw new Error("age not confirmed");

  const subtotal = items.reduce((s, i) => s + i.sum, 0);
  const method = body.method === "pickup" ? "pickup" : "delivery";
  let fee = 0;
  let zone = null;
  if (method === "delivery") {
    const postal = String(body.address?.postal || "").trim();
    let len = 0;
    for (const z of catalog.delivery.zones)
      for (const pre of z.postalPrefixes)
        if (postal.startsWith(pre) && pre.length > len) { zone = z; len = pre.length; }
    if (!zone) throw new Error("no delivery zone");
    if (subtotal < catalog.delivery.minOrder) throw new Error("below minimum order");
    fee = subtotal >= zone.freeFrom ? 0 : zone.fee;
  }
  const c = body.customer || {};
  if (!c.name || !c.phone) throw new Error("name and phone required");
  const clip = (s, n = 200) => String(s || "").slice(0, n);
  return {
    lang, items, subtotal, fee, total: subtotal + fee, method, zone, iva: ivaBreakdown(items, fee),
    pay: body.pay === "courier" ? "courier" : "online",
    customer: { name: clip(c.name, 100), phone: clip(c.phone, 40), email: clip(c.email, 120) },
    address: { street: clip(body.address?.street), postal: clip(body.address?.postal, 10), city: clip(body.address?.city, 60) },
    date: clip(body.date, 20), slot: clip(body.slot, 20), comment: clip(body.comment, 400),
  };
}

const eur = (c) => (c / 100).toFixed(2).replace(".", ",") + " €";
export const itemName = (i) => i.p.name.ru + (i.p.unit === "kg" ? ` (${String(i.qty).replace(".", ",")} кг)` : "");

export function orderText(o, title) {
  const lines = [
    (catalog.demo ? "🧪 ТЕСТ (прототип сайта) · " : "") + title,
    "",
    ...o.items.map((i) => `• ${itemName(i)}${i.p.unit === "kg" ? "" : " × " + i.qty} — ${eur(i.sum)}`),
    "",
    `Товары: ${eur(o.subtotal)}`,
    `Доставка: ${eur(o.fee)}`,
    `ИТОГО: ${eur(o.total)}`,
    ...o.iva.map((v) => `  в т.ч. IVA ${v.rate}%: ${eur(v.amount)}`),
    "",
    o.method === "pickup" ? "Самовывоз" : `Доставка: ${o.address.street}, ${o.address.postal} ${o.address.city}`,
    `Когда: ${o.date} ${o.slot}`,
    `Клиент: ${o.customer.name}, ${o.customer.phone}${o.customer.email ? ", " + o.customer.email : ""}`,
    `Оплата: ${o.pay === "online" ? "онлайн" : "при получении"}`,
  ];
  if (o.comment) lines.push(`Комментарий: ${o.comment}`);
  return lines.join("\n");
}

// Уведомление магазину в Telegram. Переменные: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
export async function notify(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
  });
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
