// Один адрес для сайта: всё ведёт на https://tepemokalicante.es (301, путь и параметры сохраняются).
// - www.tepemokalicante.es → tepemokalicante.es (чтобы не было двух копий сайта с разным кэшем)
// - teremokalicante.es и www.teremokalicante.es (латиницей, если домен куплен и подключён к проекту) → tepemokalicante.es
const MAIN = "tepemokalicante.es";
const ALIASES = ["www.tepemokalicante.es", "teremokalicante.es", "www.teremokalicante.es"];

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (ALIASES.includes(url.hostname)) {
    url.hostname = MAIN;
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
