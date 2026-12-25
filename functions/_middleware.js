// Один адрес для сайта: www.tepemokalicante.es → tepemokalicante.es (301).
// Так у посетителей не бывает двух копий сайта с разным кэшем.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname.startsWith("www.")) {
    url.hostname = url.hostname.slice(4);
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
