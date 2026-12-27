// POST /api/stripe-webhook — Stripe сообщает об успешной оплате, заказ уходит магазину в Telegram.
// В панели Stripe: Developers → Webhooks → endpoint https://<сайт>/api/stripe-webhook,
// событие checkout.session.completed. Секрет подписи — в переменную STRIPE_WEBHOOK_SECRET.
import { notify, json } from "../_order.js";

async function verify(payload, header, secret) {
  const parts = Object.fromEntries(header.split(",").map((kv) => kv.split("=")));
  if (!parts.t || !parts.v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${parts.t}.${payload}`));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex === parts.v1;
}

const eur = (c) => (Number(c) / 100).toFixed(2).replace(".", ",") + " €";

export async function onRequestPost({ request, env }) {
  const payload = await request.text();
  const ok = await verify(payload, request.headers.get("stripe-signature") || "", env.STRIPE_WEBHOOK_SECRET || "");
  if (!ok) return json({ error: "bad signature" }, 400);
  const event = JSON.parse(payload);
  if (event.type !== "checkout.session.completed") return json({ received: true });

  const s = event.data.object;
  const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${s.id}/line_items?limit=100`, {
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
  });
  const items = r.ok ? (await r.json()).data : [];
  const m = s.metadata || {};
  const text = [
    (s.livemode === false ? "🧪 ТЕСТ (тестовая оплата Stripe) · " : "") + "✅ Новый ОПЛАЧЕННЫЙ заказ",
    "",
    ...items.map((i) => `• ${i.description}${i.quantity > 1 ? " × " + i.quantity : ""} — ${eur(i.amount_total)}`),
    "",
    `ИТОГО оплачено: ${eur(s.amount_total)}`,
    s.total_details?.amount_tax ? `  в т.ч. IVA: ${eur(s.total_details.amount_tax)}` : "",
    "",
    m.method === "pickup" ? "Самовывоз" : `Доставка: ${m.street}, ${m.postal} ${m.city}`,
    `Когда: ${m.date || ""} ${m.slot || ""}`,
    `Клиент: ${m.name}, ${m.phone}${m.email ? ", " + m.email : ""}`,
    m.comment ? `Комментарий: ${m.comment}` : "",
  ].join("\n");
  await notify(env, text);
  return json({ received: true });
}
