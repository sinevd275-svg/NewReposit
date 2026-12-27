// POST /api/checkout — создаёт заказ.
// Онлайн-оплата: Stripe Checkout (карты, Apple Pay, Google Pay включаются в панели Stripe).
// Оплата при получении: заказ сразу уходит магазину в Telegram.
// Переменные окружения: STRIPE_SECRET_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
import { buildOrder, orderText, notify, itemName, json, ivaRate, deliveryIva } from "../_order.js";

export async function onRequestPost({ request, env }) {
  let o;
  try {
    o = buildOrder(await request.json());
  } catch (e) {
    return json({ error: e.message }, 400);
  }

  if (o.pay === "courier") {
    await notify(env, orderText(o, "🛒 Новый заказ (оплата при получении)"));
    return json({ ok: true });
  }

  if (!env.STRIPE_SECRET_KEY) return json({ error: "payments not configured" }, 501);

  const origin = new URL(request.url).origin;
  const f = new URLSearchParams();
  f.set("mode", "payment");
  f.set("locale", o.lang === "es" ? "es" : o.lang === "ru" ? "ru" : o.lang === "en" ? "en" : "auto");
  f.set("success_url", `${origin}/shop.html?paid=1`);
  f.set("cancel_url", `${origin}/shop.html#checkout`);
  f.set("phone_number_collection[enabled]", "false");
  if (o.customer.email) f.set("customer_email", o.customer.email);
  const lines = o.items.map((i) => ({
    name: itemName(i),
    amount: i.p.unit === "kg" ? i.sum : i.p.price,
    qty: i.p.unit === "kg" ? 1 : i.qty,
    iva: ivaRate(i.p),
  }));
  if (o.fee) lines.push({ name: "Доставка / Entrega", amount: o.fee, qty: 1, iva: deliveryIva() });
  // IVA уже входит в цены: Stripe показывает его отдельной строкой («IVA … incluido»).
  const rates = await taxRates(env, [...new Set(lines.map((l) => l.iva))]);
  lines.forEach((l, n) => {
    if (rates[l.iva]) f.set(`line_items[${n}][tax_rates][0]`, rates[l.iva]);
    f.set(`line_items[${n}][price_data][currency]`, "eur");
    f.set(`line_items[${n}][price_data][unit_amount]`, String(l.amount));
    f.set(`line_items[${n}][price_data][product_data][name]`, l.name);
    f.set(`line_items[${n}][quantity]`, String(l.qty));
  });
  // Данные для уведомления после оплаты (каждое значение не длиннее 500 символов).
  const meta = {
    method: o.method, date: o.date, slot: o.slot,
    name: o.customer.name, phone: o.customer.phone, email: o.customer.email,
    street: o.address.street, postal: o.address.postal, city: o.address.city,
    comment: o.comment, subtotal: String(o.subtotal), fee: String(o.fee),
  };
  for (const [k, v] of Object.entries(meta)) if (v) f.set(`metadata[${k}]`, v);

  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: f,
  });
  const s = await r.json();
  if (!r.ok) return json({ error: s.error?.message || "stripe error" }, 502);
  return json({ url: s.url });
}

// Находит в Stripe включённые в цену ставки «IVA N%» или создаёт недостающие. Возвращает { N: "txr_…" }.
async function taxRates(env, percents) {
  const auth = { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` };
  const out = {};
  try {
    const r = await fetch("https://api.stripe.com/v1/tax_rates?active=true&inclusive=true&limit=100", { headers: auth });
    const list = r.ok ? (await r.json()).data : [];
    for (const t of list) if (t.display_name === "IVA" && t.country === "ES" && percents.includes(t.percentage)) out[t.percentage] ??= t.id;
    for (const p of percents) {
      if (out[p]) continue;
      const b = new URLSearchParams({ display_name: "IVA", inclusive: "true", percentage: String(p), country: "ES", jurisdiction: "ES", description: `IVA ${p}%` });
      const c = await fetch("https://api.stripe.com/v1/tax_rates", { method: "POST", headers: { ...auth, "Content-Type": "application/x-www-form-urlencoded" }, body: b });
      if (c.ok) out[p] = (await c.json()).id;
    }
  } catch (e) { /* без ставок оплата всё равно пройдёт */ }
  return out;
}
