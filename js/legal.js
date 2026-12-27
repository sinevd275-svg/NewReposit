/*
 * Юридические страницы (legal.html): Aviso legal, Condiciones de venta, Privacidad, Cookies.
 * ЧЕРНОВИК: перед запуском тексты должен проверить юрист или gestor хозяйки.
 * Данные владельца хозяйка заполняет в админке (admin.html → «Юр. данные»), они хранятся в data/catalog.json → legal.
 * Поля из js/config.js → legal используются, только если в каталоге поле пустое.
 * Зоны и стоимость доставки берутся из data/catalog.json.
 */
(function () {
  "use strict";
  var S = window.STORE;
  var L = S.legal || {};
  var LANGS = ["es", "en", "ru", "uk"];
  var lang = pickLang();
  var catalog = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) >= 0) return q;
    try { var s = localStorage.getItem("lang"); if (LANGS.indexOf(s) >= 0) return s; } catch (e) {}
    var nav = (navigator.languages || [navigator.language || "es"]).map(function (l) { return l.slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) {
      if (nav[i] === "uk") return "uk";
      if (nav[i] === "ru" || nav[i] === "be") return "ru";
      if (nav[i] === "es" || nav[i] === "ca") return "es";
      if (nav[i] === "en") return "en";
    }
    return "es";
  }

  var shopAddr = S.address.street + ", " + S.address.postalCode + " " + S.address.city;
  var site = location.host || "newreposit.pages.dev";

  // Значение владельца или пометка [ЗАПОЛНИТЬ]
  function val(key, label) {
    var v = L[key];
    if (key === "email" && !v) v = S.email;
    if (key === "phone" && !v) v = S.phone;
    if (v) return esc(v);
    return '<mark class="todo">[ЗАПОЛНИТЬ: ' + esc(label) + "]</mark>";
  }
  function emailLink() {
    var v = L.email || S.email;
    return v ? '<a href="mailto:' + esc(v) + '">' + esc(v) + "</a>" : val("email", "e-mail");
  }
  function missing() {
    return !L.holder || !L.nif || !L.domicile || !(L.email || S.email);
  }
  function tokens(html) {
    return html
      .replace(/\{holder\}/g, val("holder", "nombre y apellidos / razón social"))
      .replace(/\{nif\}/g, val("nif", "NIF / CIF"))
      .replace(/\{domicile\}/g, val("domicile", "domicilio fiscal"))
      .replace(/\{email\}/g, emailLink())
      .replace(/\{phone\}/g, val("phone", "teléfono"))
      .replace(/\{registry\}/g, L.registry === "-" ? "" : "<li>" + T[lang].registryLabel + ": " + val("registry", "Registro Mercantil (solo si es sociedad; si es autónomo, poner \"-\")") + "</li>")
      .replace(/\{shopAddr\}/g, esc(shopAddr))
      .replace(/\{site\}/g, esc(site))
      .replace(/\{zones\}/g, zonesTable());
  }

  function money(c) {
    return (c / 100).toLocaleString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : lang === "en" ? "en-IE" : "es-ES", { style: "currency", currency: "EUR" });
  }
  function zonesTable() {
    var tt = T[lang];
    if (!catalog || !catalog.delivery) return "";
    var d = catalog.delivery;
    var rows = (d.zones || []).map(function (z) {
      var name = (z.name && (z.name[lang] || z.name.es)) || z.id;
      return "<tr><td>" + esc(name) + "<br><small>" + esc((z.postalPrefixes || []).join(", ")) + "…</small></td><td>" +
        money(z.fee) + "</td><td>" + (z.freeFrom ? money(z.freeFrom) : "—") + "</td></tr>";
    }).join("");
    return '<table class="ltable"><thead><tr><th>' + tt.zZone + "</th><th>" + tt.zFee + "</th><th>" + tt.zFree + "</th></tr></thead><tbody>" + rows +
      "</tbody></table><p>" + tt.zMin + " <strong>" + money(d.minOrder || 0) + "</strong>. " + tt.zSlots + " " + esc((d.slots || []).join(", ")) + ".</p>";
  }

  /* ======================= ТЕКСТЫ ======================= */
  var T = {};

  T.es = {
    htmlLang: "es", title: "Información legal", back: "Volver a la tienda",
    toc: ["Aviso legal", "Condiciones de venta", "Privacidad", "Cookies"],
    draft: "Texto provisional: pendiente de completar con los datos del titular y de revisión jurídica.",
    registryLabel: "Datos registrales",
    zZone: "Zona (códigos postales)", zFee: "Envío", zFree: "Gratis desde", zMin: "Pedido mínimo para entrega a domicilio:", zSlots: "Franjas horarias de entrega:",
    legal:
      "<h2 id=\"legal\">Aviso legal</h2>" +
      "<p>En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se informa de los datos del titular de este sitio web ({site}):</p>" +
      "<ul><li>Titular: {holder}</li><li>NIF/CIF: {nif}</li><li>Domicilio: {domicile}</li><li>Establecimiento: tienda TEPEMOK, {shopAddr}</li><li>E-mail: {email}</li><li>Teléfono: {phone}</li>{registry}</ul>" +
      "<h3>Uso del sitio</h3><p>El acceso al sitio es gratuito. El usuario se compromete a utilizarlo conforme a la ley y a estas condiciones. Las fotografías de los productos son orientativas; el envase puede variar según el lote.</p>" +
      "<h3>Propiedad intelectual</h3><p>Los textos, el logotipo, el diseño y el código del sitio pertenecen al titular o se usan con autorización. Las marcas de los productos pertenecen a sus respectivos fabricantes. No se permite su reproducción sin autorización.</p>" +
      "<h3>Responsabilidad</h3><p>El titular procura que la información sea correcta y esté actualizada, pero no se hace responsable de errores tipográficos ni de interrupciones técnicas ajenas a su control. Los enlaces a sitios de terceros (mapas, pasarela de pago) se rigen por las condiciones de esos terceros.</p>" +
      "<h3>Legislación aplicable</h3><p>Este aviso se rige por la legislación española.</p>",
    terms:
      "<h2 id=\"terms\">Condiciones de venta, entrega y devoluciones</h2>" +
      "<p>Estas condiciones regulan las compras realizadas en la tienda online de TEPEMOK. El vendedor es {holder}, NIF/CIF {nif}. Al confirmar un pedido, el cliente declara haberlas leído y aceptado. Idiomas disponibles para contratar: español, inglés, ruso y ucraniano.</p>" +
      "<h3>1. Productos y precios</h3><p>Los precios se expresan en euros e incluyen el IVA aplicable. El coste de envío se muestra antes de confirmar el pedido. Los productos vendidos a peso se cobran por el peso real, que puede variar ligeramente respecto al indicado; si la diferencia supera el 10 %, le avisaremos antes de la entrega. Las ofertas son válidas hasta fin de existencias.</p>" +
      "<h3>2. Pedido</h3><p>El pedido se realiza añadiendo productos a la cesta, indicando los datos de entrega y confirmando el pago. Recibirá la confirmación por teléfono o e-mail. Si algún producto no estuviera disponible, le propondremos una alternativa o le devolveremos su importe.</p>" +
      "<h3>3. Venta de bebidas alcohólicas</h3><p>Está prohibida la venta de bebidas alcohólicas a menores de 18 años. Al pedir estos productos, el cliente declara ser mayor de edad. En la entrega o recogida se podrá solicitar un documento de identidad; si no se acredita la mayoría de edad, esos productos no se entregarán y se reembolsará su importe.</p>" +
      "<h3>4. Pago</h3><p>Pago online con tarjeta, Apple Pay, Google Pay u otros métodos mostrados en la página de pago, procesado de forma segura por Stripe; TEPEMOK no ve ni guarda los datos de su tarjeta. También puede pagar al recibir el pedido o en la tienda, si se ofrece esa opción en el formulario.</p>" +
      "<h3>5. Entrega y recogida</h3><p>Entregamos a domicilio en las zonas siguientes, el día y la franja horaria elegidos al hacer el pedido:</p>{zones}" +
      "<p>También puede recoger el pedido gratis en la tienda ({shopAddr}). Los productos refrigerados y congelados se transportan manteniendo la cadena de frío; le rogamos que esté disponible en la franja elegida. Si no hay nadie en el domicilio, le llamaremos para acordar una nueva entrega.</p>" +
      "<h3>6. Derecho de desistimiento</h3><p>Puede desistir de la compra sin necesidad de justificación en un plazo de 14 días naturales desde que recibe los productos, comunicándolo por e-mail a {email} o mediante el formulario siguiente. Le devolveremos el importe, incluido el envío estándar, en un máximo de 14 días por el mismo medio de pago; podremos retener el reembolso hasta recibir los productos. Los gastos de devolución corren a cargo del cliente, salvo que la devuelva en la tienda.</p>" +
      "<p><strong>Excepciones</strong> (artículo 103 del Real Decreto Legislativo 1/2007): no cabe desistimiento en productos que puedan deteriorarse o caducar con rapidez (productos frescos, refrigerados y congelados, pan, repostería), ni en productos precintados por razones de salud o higiene que hayan sido desprecintados tras la entrega (por ejemplo, alimentos o bebidas abiertos).</p>" +
      "<div class=\"lform\"><p><strong>Modelo de formulario de desistimiento</strong></p><p>A la atención de {holder}, {domicile}, {email}:<br>Por la presente le comunico que desisto de mi contrato de venta de los siguientes bienes: ____<br>Pedido el / recibido el: ____<br>Nombre del consumidor: ____<br>Domicilio del consumidor: ____<br>Firma (solo si se envía en papel) y fecha: ____</p></div>" +
      "<h3>7. Productos defectuosos o erróneos</h3><p>Si recibe un producto dañado, caducado o distinto del pedido, avísenos lo antes posible (a ser posible en 24 horas) con una foto, por teléfono o a {email}. Lo cambiaremos o le devolveremos su importe sin coste. Esto no limita su garantía legal de conformidad.</p>" +
      "<h3>8. Reclamaciones</h3><p>Puede dirigir sus reclamaciones a {email} o a la tienda, donde hay hojas oficiales de reclamaciones a su disposición. Las condiciones se rigen por la ley española; para cualquier controversia serán competentes los juzgados del domicilio del consumidor.</p>",
    privacy:
      "<h2 id=\"privacy\">Política de privacidad</h2>" +
      "<p>Tratamos sus datos personales conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).</p>" +
      "<h3>Responsable</h3><p>{holder}, NIF/CIF {nif}, {domicile}. E-mail: {email}.</p>" +
      "<h3>Qué datos tratamos</h3><p>Los que nos facilita al hacer un pedido: nombre, teléfono, e-mail (opcional), dirección de entrega, fecha y franja, comentarios, productos pedidos e importe, y la confirmación de mayoría de edad si compra alcohol. Los datos de la tarjeta los recoge directamente Stripe; nosotros no tenemos acceso a ellos.</p>" +
      "<h3>Para qué y con qué base legal</h3><ul><li>Gestionar, cobrar y entregar su pedido y atender sus consultas y reclamaciones: ejecución del contrato (art. 6.1.b RGPD).</li><li>Cumplir obligaciones contables, fiscales y de consumo: obligación legal (art. 6.1.c RGPD).</li></ul><p>No enviamos publicidad ni elaboramos perfiles. No es obligatorio facilitar los datos, pero sin ellos no podemos tramitar el pedido.</p>" +
      "<h3>Cuánto tiempo los conservamos</h3><p>Mientras dure la relación y, después, durante los plazos legales (en general, 6 años para la documentación contable y fiscal); luego se suprimen.</p>" +
      "<h3>Con quién los compartimos</h3><p>Solo con proveedores que nos prestan servicios, como encargados del tratamiento:</p><ul><li>Stripe Payments Europe Ltd. (Irlanda): procesamiento de pagos.</li><li>Cloudflare, Inc.: alojamiento del sitio web.</li><li>Telegram: recepción interna de los avisos de pedido por parte de la tienda.</li><li>Personal o servicio de reparto que realiza la entrega.</li></ul><p>Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico Europeo; en ese caso lo hacen con las garantías previstas en el RGPD (decisiones de adecuación o cláusulas contractuales tipo de la Comisión Europea). No cedemos sus datos a terceros salvo obligación legal.</p>" +
      "<h3>Sus derechos</h3><p>Puede ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad escribiendo a {email}. Si considera que no hemos atendido correctamente su solicitud, puede reclamar ante la Agencia Española de Protección de Datos (<a href=\"https://www.aepd.es\" target=\"_blank\" rel=\"noopener\">www.aepd.es</a>).</p>",
    cookies:
      "<h2 id=\"cookies\">Política de cookies</h2>" +
      "<p>Este sitio no utiliza cookies de publicidad ni de analítica. Solo guarda en su navegador (almacenamiento local) el idioma elegido y el contenido de la cesta. Son técnicas y necesarias para el funcionamiento del sitio, por lo que no requieren consentimiento (art. 22.2 LSSI-CE).</p>" +
      "<ul><li><strong>Mapa de Google:</strong> el mapa de la sección «Cómo llegar» solo se carga si pulsa «Mostrar mapa». Entonces Google puede instalar sus propias cookies, según su <a href=\"https://policies.google.com/technologies/cookies\" target=\"_blank\" rel=\"noopener\">política de cookies</a>.</li>" +
      "<li><strong>Pago:</strong> la página de pago la presta Stripe en su propio dominio y usa sus cookies, necesarias para el pago seguro y la prevención del fraude (<a href=\"https://stripe.com/es/legal/cookies-policy\" target=\"_blank\" rel=\"noopener\">política de cookies de Stripe</a>).</li></ul>" +
      "<p>Puede borrar los datos guardados desde la configuración de su navegador.</p>",
    updated: "Última actualización:"
  };

  T.en = {
    htmlLang: "en", title: "Legal information", back: "Back to the shop",
    toc: ["Legal notice", "Terms of sale", "Privacy", "Cookies"],
    draft: "Provisional text: the owner's details still need to be completed and the text reviewed by a legal adviser.",
    registryLabel: "Registration details",
    zZone: "Zone (postcodes)", zFee: "Delivery", zFree: "Free from", zMin: "Minimum order for home delivery:", zSlots: "Delivery time slots:",
    legal:
      "<h2 id=\"legal\">Legal notice</h2>" +
      "<p>In accordance with article 10 of Spanish Law 34/2002 on information society services and e-commerce (LSSI-CE), the details of the owner of this website ({site}) are:</p>" +
      "<ul><li>Owner: {holder}</li><li>Tax ID (NIF/CIF): {nif}</li><li>Address: {domicile}</li><li>Shop: TEPEMOK, {shopAddr}</li><li>E-mail: {email}</li><li>Phone: {phone}</li>{registry}</ul>" +
      "<h3>Use of the site</h3><p>Access to the site is free. Users agree to use it lawfully and in line with these terms. Product photos are for guidance; packaging may vary by batch.</p>" +
      "<h3>Intellectual property</h3><p>The texts, logo, design and code of the site belong to the owner or are used with permission. Product brands belong to their manufacturers. They may not be reproduced without permission.</p>" +
      "<h3>Liability</h3><p>The owner tries to keep the information accurate and up to date but is not liable for typographical errors or technical interruptions beyond its control. Links to third-party sites (maps, payment gateway) are governed by those third parties' terms.</p>" +
      "<h3>Governing law</h3><p>This notice is governed by Spanish law.</p>",
    terms:
      "<h2 id=\"terms\">Terms of sale, delivery and returns</h2>" +
      "<p>These terms govern purchases made in the TEPEMOK online shop. The seller is {holder}, tax ID {nif}. By confirming an order, the customer confirms having read and accepted them. Languages available for the contract: Spanish, English, Russian and Ukrainian. In case of discrepancy, the Spanish version prevails.</p>" +
      "<h3>1. Products and prices</h3><p>Prices are in euros and include the applicable VAT (IVA). The delivery cost is shown before you confirm the order. Products sold by weight are charged by actual weight, which may differ slightly from the stated weight; if the difference exceeds 10%, we will let you know before delivery. Offers are valid while stocks last.</p>" +
      "<h3>2. Orders</h3><p>You order by adding products to the basket, entering your delivery details and confirming payment. We will confirm by phone or e-mail. If a product is unavailable, we will offer an alternative or refund it.</p>" +
      "<h3>3. Alcoholic drinks</h3><p>The sale of alcoholic drinks to anyone under 18 is prohibited. By ordering these products, the customer declares that they are of legal age. ID may be requested on delivery or pick-up; if legal age is not shown, those products will not be handed over and their price will be refunded.</p>" +
      "<h3>4. Payment</h3><p>Online payment by card, Apple Pay, Google Pay or other methods shown on the payment page, processed securely by Stripe; TEPEMOK never sees or stores your card details. You can also pay on delivery or in the shop if that option is offered in the form.</p>" +
      "<h3>5. Delivery and pick-up</h3><p>We deliver to the following zones on the day and time slot chosen when ordering:</p>{zones}" +
      "<p>You can also pick up your order free of charge at the shop ({shopAddr}). Chilled and frozen products are transported keeping the cold chain; please be available during the chosen slot. If nobody is home, we will call you to arrange a new delivery.</p>" +
      "<h3>6. Right of withdrawal</h3><p>You may withdraw from the purchase without giving a reason within 14 calendar days of receiving the products, by e-mail to {email} or using the form below. We will refund the amount, including standard delivery, within 14 days using the same payment method; we may withhold the refund until we receive the products. Return costs are borne by the customer unless the goods are returned in the shop.</p>" +
      "<p><strong>Exceptions</strong> (article 103 of Spanish Royal Legislative Decree 1/2007): the right of withdrawal does not apply to goods that can deteriorate or expire rapidly (fresh, chilled and frozen products, bread, pastries), nor to sealed goods unsuitable for return for health or hygiene reasons once unsealed after delivery (e.g. opened food or drinks).</p>" +
      "<div class=\"lform\"><p><strong>Model withdrawal form</strong></p><p>To {holder}, {domicile}, {email}:<br>I hereby give notice that I withdraw from my contract of sale of the following goods: ____<br>Ordered on / received on: ____<br>Name of consumer: ____<br>Address of consumer: ____<br>Signature (only if sent on paper) and date: ____</p></div>" +
      "<h3>7. Faulty or wrong products</h3><p>If you receive a damaged, expired or wrong product, let us know as soon as possible (ideally within 24 hours) with a photo, by phone or at {email}. We will replace or refund it at no cost. This does not limit your statutory conformity guarantee.</p>" +
      "<h3>8. Complaints</h3><p>You can send complaints to {email} or to the shop, where official complaint forms (hojas de reclamaciones) are available. These terms are governed by Spanish law; the courts of the consumer's place of residence have jurisdiction.</p>",
    privacy:
      "<h2 id=\"privacy\">Privacy policy</h2>" +
      "<p>We process your personal data in accordance with Regulation (EU) 2016/679 (GDPR) and Spanish Organic Law 3/2018 (LOPDGDD).</p>" +
      "<h3>Controller</h3><p>{holder}, tax ID {nif}, {domicile}. E-mail: {email}.</p>" +
      "<h3>What data we process</h3><p>The data you give us when ordering: name, phone, e-mail (optional), delivery address, date and time slot, comments, the products ordered and the amount, and the age confirmation if you buy alcohol. Card details are collected directly by Stripe; we have no access to them.</p>" +
      "<h3>Purposes and legal basis</h3><ul><li>To manage, charge and deliver your order and handle your questions and complaints: performance of the contract (art. 6.1.b GDPR).</li><li>To meet accounting, tax and consumer-law obligations: legal obligation (art. 6.1.c GDPR).</li></ul><p>We do not send advertising or build profiles. Providing the data is not mandatory, but without it we cannot process the order.</p>" +
      "<h3>How long we keep it</h3><p>For as long as the relationship lasts and afterwards for the statutory periods (generally 6 years for accounting and tax records); then it is deleted.</p>" +
      "<h3>Who we share it with</h3><p>Only with providers who perform services for us, as data processors:</p><ul><li>Stripe Payments Europe Ltd. (Ireland): payment processing.</li><li>Cloudflare, Inc.: website hosting.</li><li>Telegram: the shop's internal receipt of order notifications.</li><li>The staff or courier service making the delivery.</li></ul><p>Some of these providers may process data outside the European Economic Area; in that case they do so with the safeguards provided by the GDPR (adequacy decisions or the European Commission's standard contractual clauses). We do not disclose your data to third parties unless required by law.</p>" +
      "<h3>Your rights</h3><p>You can exercise your rights of access, rectification, erasure, objection, restriction of processing and portability by writing to {email}. If you believe we have not handled your request properly, you can complain to the Spanish Data Protection Agency (<a href=\"https://www.aepd.es\" target=\"_blank\" rel=\"noopener\">www.aepd.es</a>).</p>",
    cookies:
      "<h2 id=\"cookies\">Cookie policy</h2>" +
      "<p>This site does not use advertising or analytics cookies. It only stores in your browser (local storage) the language you chose and the contents of your basket. These are technical and necessary for the site to work, so they do not require consent (art. 22.2 LSSI-CE).</p>" +
      "<ul><li><strong>Google map:</strong> the map in the “How to get here” section only loads if you click “Show map”. Google may then set its own cookies under its <a href=\"https://policies.google.com/technologies/cookies\" target=\"_blank\" rel=\"noopener\">cookie policy</a>.</li>" +
      "<li><strong>Payment:</strong> the payment page is provided by Stripe on its own domain and uses its cookies, needed for secure payment and fraud prevention (<a href=\"https://stripe.com/legal/cookies-policy\" target=\"_blank\" rel=\"noopener\">Stripe cookie policy</a>).</li></ul>" +
      "<p>You can delete stored data in your browser settings.</p>",
    updated: "Last updated:"
  };

  T.ru = {
    htmlLang: "ru", title: "Правовая информация", back: "Вернуться в магазин",
    toc: ["Правовое уведомление", "Условия продажи", "Конфиденциальность", "Cookies"],
    draft: "Предварительный текст: нужно дополнить данными владельца и проверить у юриста.",
    registryLabel: "Регистрационные данные",
    zZone: "Зона (почтовые индексы)", zFee: "Доставка", zFree: "Бесплатно от", zMin: "Минимальный заказ для доставки на дом:", zSlots: "Интервалы доставки:",
    legal:
      "<h2 id=\"legal\">Правовое уведомление (Aviso legal)</h2>" +
      "<p>В соответствии со статьёй 10 испанского Закона 34/2002 об услугах информационного общества и электронной торговле (LSSI-CE) сообщаем данные владельца сайта ({site}):</p>" +
      "<ul><li>Владелец: {holder}</li><li>NIF/CIF: {nif}</li><li>Адрес: {domicile}</li><li>Магазин: TEPEMOK, {shopAddr}</li><li>E-mail: {email}</li><li>Телефон: {phone}</li>{registry}</ul>" +
      "<h3>Использование сайта</h3><p>Доступ к сайту бесплатный. Пользователь обязуется использовать его в соответствии с законом и этими условиями. Фотографии товаров носят ознакомительный характер; упаковка может отличаться в зависимости от партии.</p>" +
      "<h3>Интеллектуальная собственность</h3><p>Тексты, логотип, дизайн и код сайта принадлежат владельцу или используются с разрешения. Товарные знаки продуктов принадлежат их производителям. Копирование без разрешения запрещено.</p>" +
      "<h3>Ответственность</h3><p>Владелец старается поддерживать информацию точной и актуальной, но не несёт ответственности за опечатки и технические сбои, не зависящие от него. Ссылки на сторонние сайты (карты, платёжный сервис) регулируются условиями этих сайтов.</p>" +
      "<h3>Применимое право</h3><p>Уведомление регулируется законодательством Испании.</p>",
    terms:
      "<h2 id=\"terms\">Условия продажи, доставки и возврата</h2>" +
      "<p>Эти условия регулируют покупки в интернет-магазине TEPEMOK. Продавец: {holder}, NIF/CIF {nif}. Подтверждая заказ, покупатель подтверждает, что прочитал и принял их. Договор можно заключить на испанском, английском, русском и украинском языках. При расхождениях преимущество имеет испанская версия.</p>" +
      "<h3>1. Товары и цены</h3><p>Цены указаны в евро и включают применимый НДС (IVA). Стоимость доставки показывается до подтверждения заказа. Весовые товары оплачиваются по фактическому весу, который может немного отличаться от указанного; если разница больше 10 %, мы предупредим вас до доставки. Акции действуют, пока товар есть в наличии.</p>" +
      "<h3>2. Заказ</h3><p>Чтобы оформить заказ, добавьте товары в корзину, укажите данные для доставки и подтвердите оплату. Мы подтвердим заказ по телефону или e-mail. Если какого-то товара не окажется, мы предложим замену или вернём деньги за него.</p>" +
      "<h3>3. Продажа алкоголя</h3><p>Продажа алкогольных напитков лицам младше 18 лет запрещена. Заказывая такие товары, покупатель подтверждает, что ему исполнилось 18 лет. При доставке или самовывозе могут попросить документ, удостоверяющий личность; если возраст не подтверждён, алкоголь не будет выдан, а его стоимость будет возвращена.</p>" +
      "<h3>4. Оплата</h3><p>Онлайн-оплата картой, Apple Pay, Google Pay или другими способами, которые показаны на странице оплаты. Платёж безопасно обрабатывает Stripe; TEPEMOK не видит и не хранит данные вашей карты. Также можно оплатить при получении или в магазине, если этот вариант предложен в форме заказа.</p>" +
      "<h3>5. Доставка и самовывоз</h3><p>Мы доставляем на дом в следующие зоны в день и интервал, выбранные при заказе:</p>{zones}" +
      "<p>Заказ также можно бесплатно забрать в магазине ({shopAddr}). Охлаждённые и замороженные продукты перевозятся с соблюдением холодовой цепи; пожалуйста, будьте на месте в выбранный интервал. Если дома никого не будет, мы позвоним и договоримся о новой доставке.</p>" +
      "<h3>6. Право на отказ от покупки</h3><p>Вы можете отказаться от покупки без объяснения причин в течение 14 календарных дней с момента получения товара, написав на {email} или отправив форму ниже. Мы вернём деньги, включая стандартную доставку, в течение 14 дней тем же способом оплаты; возврат может быть выполнен после получения нами товара. Расходы на возврат несёт покупатель, если только он не возвращает товар в магазине.</p>" +
      "<p><strong>Исключения</strong> (статья 103 Королевского законодательного декрета 1/2007): право на отказ не распространяется на товары, которые быстро портятся или у которых короткий срок годности (свежие, охлаждённые и замороженные продукты, хлеб, выпечка), а также на товары в запечатанной упаковке, которые нельзя вернуть по соображениям здоровья или гигиены, если упаковка вскрыта после доставки (например, открытые продукты или напитки).</p>" +
      "<div class=\"lform\"><p><strong>Образец формы отказа</strong></p><p>Кому: {holder}, {domicile}, {email}<br>Настоящим сообщаю, что отказываюсь от договора купли-продажи следующих товаров: ____<br>Дата заказа / получения: ____<br>Имя покупателя: ____<br>Адрес покупателя: ____<br>Подпись (только при отправке на бумаге) и дата: ____</p></div>" +
      "<h3>7. Брак или ошибка в заказе</h3><p>Если вы получили повреждённый, просроченный или не тот товар, сообщите нам как можно скорее (желательно в течение 24 часов) с фото, по телефону или на {email}. Мы бесплатно заменим товар или вернём деньги. Это не ограничивает вашу законную гарантию соответствия товара.</p>" +
      "<h3>8. Жалобы</h3><p>Жалобы можно направить на {email} или в магазин, где есть официальные бланки жалоб (hojas de reclamaciones). Условия регулируются законодательством Испании; споры рассматривают суды по месту жительства покупателя.</p>",
    privacy:
      "<h2 id=\"privacy\">Политика конфиденциальности</h2>" +
      "<p>Мы обрабатываем персональные данные в соответствии с Регламентом (ЕС) 2016/679 (GDPR/RGPD) и испанским Органическим законом 3/2018 (LOPDGDD).</p>" +
      "<h3>Ответственный за обработку</h3><p>{holder}, NIF/CIF {nif}, {domicile}. E-mail: {email}.</p>" +
      "<h3>Какие данные мы обрабатываем</h3><p>Те, что вы указываете при заказе: имя, телефон, e-mail (по желанию), адрес доставки, дату и интервал, комментарий, состав и сумму заказа, а также подтверждение возраста при покупке алкоголя. Данные карты собирает непосредственно Stripe; у нас к ним нет доступа.</p>" +
      "<h3>Цели и правовые основания</h3><ul><li>Оформление, оплата и доставка заказа, ответы на вопросы и жалобы: исполнение договора (ст. 6.1.b GDPR).</li><li>Выполнение бухгалтерских, налоговых и потребительских обязанностей: требование закона (ст. 6.1.c GDPR).</li></ul><p>Мы не рассылаем рекламу и не составляем профили. Предоставлять данные не обязательно, но без них мы не сможем выполнить заказ.</p>" +
      "<h3>Сроки хранения</h3><p>Пока длятся отношения, а затем в течение установленных законом сроков (как правило, 6 лет для бухгалтерских и налоговых документов); после этого данные удаляются.</p>" +
      "<h3>Кому мы передаём данные</h3><p>Только поставщикам услуг, которые обрабатывают их по нашему поручению:</p><ul><li>Stripe Payments Europe Ltd. (Ирландия): обработка платежей.</li><li>Cloudflare, Inc.: хостинг сайта.</li><li>Telegram: получение магазином внутренних уведомлений о заказах.</li><li>Сотрудники или служба, которые доставляют заказ.</li></ul><p>Некоторые из этих поставщиков могут обрабатывать данные за пределами Европейской экономической зоны; в этом случае применяются гарантии, предусмотренные GDPR (решения об адекватности или стандартные договорные условия Европейской комиссии). Мы не передаём ваши данные третьим лицам, если этого не требует закон.</p>" +
      "<h3>Ваши права</h3><p>Вы можете запросить доступ к своим данным, их исправление, удаление, ограничение обработки и переносимость, а также возразить против обработки, написав на {email}. Если вы считаете, что мы неправильно рассмотрели ваш запрос, можно подать жалобу в Испанское агентство по защите данных (<a href=\"https://www.aepd.es\" target=\"_blank\" rel=\"noopener\">www.aepd.es</a>).</p>",
    cookies:
      "<h2 id=\"cookies\">Политика cookies</h2>" +
      "<p>Сайт не использует рекламные и аналитические cookies. В вашем браузере (локальном хранилище) сохраняются только выбранный язык и содержимое корзины. Это технические данные, необходимые для работы сайта, поэтому согласие на них не требуется (ст. 22.2 LSSI-CE).</p>" +
      "<ul><li><strong>Карта Google:</strong> карта в разделе «Как добраться» загружается, только если нажать «Показать карту». После этого Google может установить свои cookies согласно своей <a href=\"https://policies.google.com/technologies/cookies\" target=\"_blank\" rel=\"noopener\">политике</a>.</li>" +
      "<li><strong>Оплата:</strong> страницу оплаты предоставляет Stripe на своём домене и использует свои cookies, необходимые для безопасной оплаты и защиты от мошенничества (<a href=\"https://stripe.com/legal/cookies-policy\" target=\"_blank\" rel=\"noopener\">политика cookies Stripe</a>).</li></ul>" +
      "<p>Сохранённые данные можно удалить в настройках браузера.</p>",
    updated: "Последнее обновление:"
  };

  T.uk = {
    htmlLang: "uk", title: "Правова інформація", back: "Повернутися до магазину",
    toc: ["Правове повідомлення", "Умови продажу", "Конфіденційність", "Cookies"],
    draft: "Попередній текст: потрібно доповнити даними власника та перевірити в юриста.",
    registryLabel: "Реєстраційні дані",
    zZone: "Зона (поштові індекси)", zFee: "Доставка", zFree: "Безкоштовно від", zMin: "Мінімальне замовлення для доставки додому:", zSlots: "Інтервали доставки:",
    legal:
      "<h2 id=\"legal\">Правове повідомлення (Aviso legal)</h2>" +
      "<p>Відповідно до статті 10 іспанського Закону 34/2002 про послуги інформаційного суспільства та електронну торгівлю (LSSI-CE) повідомляємо дані власника сайту ({site}):</p>" +
      "<ul><li>Власник: {holder}</li><li>NIF/CIF: {nif}</li><li>Адреса: {domicile}</li><li>Магазин: TEPEMOK, {shopAddr}</li><li>E-mail: {email}</li><li>Телефон: {phone}</li>{registry}</ul>" +
      "<h3>Користування сайтом</h3><p>Доступ до сайту безкоштовний. Користувач зобов'язується використовувати його відповідно до закону та цих умов. Фотографії товарів мають ознайомчий характер; упаковка може відрізнятися залежно від партії.</p>" +
      "<h3>Інтелектуальна власність</h3><p>Тексти, логотип, дизайн і код сайту належать власнику або використовуються з дозволу. Торговельні марки продуктів належать їхнім виробникам. Копіювання без дозволу заборонене.</p>" +
      "<h3>Відповідальність</h3><p>Власник намагається підтримувати інформацію точною та актуальною, але не відповідає за друкарські помилки й технічні збої, що від нього не залежать. Посилання на сторонні сайти (мапи, платіжний сервіс) регулюються умовами цих сайтів.</p>" +
      "<h3>Застосовне право</h3><p>Повідомлення регулюється законодавством Іспанії.</p>",
    terms:
      "<h2 id=\"terms\">Умови продажу, доставки та повернення</h2>" +
      "<p>Ці умови регулюють покупки в інтернет-магазині TEPEMOK. Продавець: {holder}, NIF/CIF {nif}. Підтверджуючи замовлення, покупець підтверджує, що прочитав і прийняв їх. Договір можна укласти іспанською, англійською, російською та українською мовами. У разі розбіжностей перевагу має іспанська версія.</p>" +
      "<h3>1. Товари та ціни</h3><p>Ціни вказано в євро з урахуванням чинного ПДВ (IVA). Вартість доставки показується до підтвердження замовлення. Вагові товари оплачуються за фактичною вагою, яка може трохи відрізнятися від вказаної; якщо різниця перевищує 10 %, ми попередимо вас до доставки. Акції діють, поки товар є в наявності.</p>" +
      "<h3>2. Замовлення</h3><p>Щоб оформити замовлення, додайте товари до кошика, вкажіть дані для доставки та підтвердьте оплату. Ми підтвердимо замовлення телефоном або e-mail. Якщо якогось товару не буде, ми запропонуємо заміну або повернемо гроші за нього.</p>" +
      "<h3>3. Продаж алкоголю</h3><p>Продаж алкогольних напоїв особам, молодшим за 18 років, заборонено. Замовляючи такі товари, покупець підтверджує, що йому виповнилося 18 років. Під час доставки або самовивозу можуть попросити документ, що посвідчує особу; якщо вік не підтверджено, алкоголь не буде видано, а його вартість буде повернено.</p>" +
      "<h3>4. Оплата</h3><p>Онлайн-оплата карткою, Apple Pay, Google Pay або іншими способами, показаними на сторінці оплати. Платіж безпечно обробляє Stripe; TEPEMOK не бачить і не зберігає дані вашої картки. Також можна сплатити під час отримання або в магазині, якщо цей варіант запропоновано у формі замовлення.</p>" +
      "<h3>5. Доставка та самовивіз</h3><p>Ми доставляємо додому в такі зони в день та інтервал, обрані під час замовлення:</p>{zones}" +
      "<p>Замовлення також можна безкоштовно забрати в магазині ({shopAddr}). Охолоджені та заморожені продукти перевозяться з дотриманням холодового ланцюга; будь ласка, будьте на місці в обраний інтервал. Якщо вдома нікого не буде, ми зателефонуємо й домовимося про нову доставку.</p>" +
      "<h3>6. Право на відмову від покупки</h3><p>Ви можете відмовитися від покупки без пояснення причин протягом 14 календарних днів з моменту отримання товару, написавши на {email} або надіславши форму нижче. Ми повернемо гроші, включно зі стандартною доставкою, протягом 14 днів тим самим способом оплати; повернення може бути здійснено після отримання нами товару. Витрати на повернення несе покупець, якщо тільки він не повертає товар у магазині.</p>" +
      "<p><strong>Винятки</strong> (стаття 103 Королівського законодавчого декрету 1/2007): право на відмову не поширюється на товари, які швидко псуються або мають короткий термін придатності (свіжі, охолоджені та заморожені продукти, хліб, випічка), а також на товари в запечатаній упаковці, які не можна повернути з міркувань здоров'я чи гігієни, якщо упаковку відкрито після доставки (наприклад, відкриті продукти або напої).</p>" +
      "<div class=\"lform\"><p><strong>Зразок форми відмови</strong></p><p>Кому: {holder}, {domicile}, {email}<br>Цим повідомляю, що відмовляюся від договору купівлі-продажу таких товарів: ____<br>Дата замовлення / отримання: ____<br>Ім'я покупця: ____<br>Адреса покупця: ____<br>Підпис (лише в разі надсилання на папері) та дата: ____</p></div>" +
      "<h3>7. Брак або помилка в замовленні</h3><p>Якщо ви отримали пошкоджений, прострочений або не той товар, повідомте нас якомога швидше (бажано протягом 24 годин) з фото, телефоном або на {email}. Ми безкоштовно замінимо товар або повернемо гроші. Це не обмежує вашу законну гарантію відповідності товару.</p>" +
      "<h3>8. Скарги</h3><p>Скарги можна надіслати на {email} або до магазину, де є офіційні бланки скарг (hojas de reclamaciones). Умови регулюються законодавством Іспанії; спори розглядають суди за місцем проживання покупця.</p>",
    privacy:
      "<h2 id=\"privacy\">Політика конфіденційності</h2>" +
      "<p>Ми обробляємо персональні дані відповідно до Регламенту (ЄС) 2016/679 (GDPR/RGPD) та іспанського Органічного закону 3/2018 (LOPDGDD).</p>" +
      "<h3>Відповідальний за обробку</h3><p>{holder}, NIF/CIF {nif}, {domicile}. E-mail: {email}.</p>" +
      "<h3>Які дані ми обробляємо</h3><p>Ті, що ви вказуєте під час замовлення: ім'я, телефон, e-mail (за бажанням), адресу доставки, дату та інтервал, коментар, склад і суму замовлення, а також підтвердження віку під час купівлі алкоголю. Дані картки збирає безпосередньо Stripe; ми не маємо до них доступу.</p>" +
      "<h3>Мета та правові підстави</h3><ul><li>Оформлення, оплата й доставка замовлення, відповіді на запитання та скарги: виконання договору (ст. 6.1.b GDPR).</li><li>Виконання бухгалтерських, податкових і споживчих обов'язків: вимога закону (ст. 6.1.c GDPR).</li></ul><p>Ми не надсилаємо рекламу й не складаємо профілів. Надавати дані не обов'язково, але без них ми не зможемо виконати замовлення.</p>" +
      "<h3>Строки зберігання</h3><p>Поки тривають відносини, а потім протягом установлених законом строків (як правило, 6 років для бухгалтерських і податкових документів); після цього дані видаляються.</p>" +
      "<h3>Кому ми передаємо дані</h3><p>Лише постачальникам послуг, які обробляють їх за нашим дорученням:</p><ul><li>Stripe Payments Europe Ltd. (Ірландія): обробка платежів.</li><li>Cloudflare, Inc.: хостинг сайту.</li><li>Telegram: отримання магазином внутрішніх сповіщень про замовлення.</li><li>Працівники або служба, які доставляють замовлення.</li></ul><p>Деякі з цих постачальників можуть обробляти дані за межами Європейського економічного простору; у такому разі застосовуються гарантії, передбачені GDPR (рішення про адекватність або стандартні договірні умови Європейської комісії). Ми не передаємо ваші дані третім особам, якщо цього не вимагає закон.</p>" +
      "<h3>Ваші права</h3><p>Ви можете запросити доступ до своїх даних, їх виправлення, видалення, обмеження обробки та перенесення, а також заперечити проти обробки, написавши на {email}. Якщо ви вважаєте, що ми неправильно розглянули ваш запит, можна подати скаргу до Іспанського агентства із захисту даних (<a href=\"https://www.aepd.es\" target=\"_blank\" rel=\"noopener\">www.aepd.es</a>).</p>",
    cookies:
      "<h2 id=\"cookies\">Політика cookies</h2>" +
      "<p>Сайт не використовує рекламні та аналітичні cookies. У вашому браузері (локальному сховищі) зберігаються лише обрана мова та вміст кошика. Це технічні дані, необхідні для роботи сайту, тому згода на них не потрібна (ст. 22.2 LSSI-CE).</p>" +
      "<ul><li><strong>Мапа Google:</strong> мапа в розділі «Як дістатися» завантажується, лише якщо натиснути «Показати мапу». Після цього Google може встановити свої cookies згідно зі своєю <a href=\"https://policies.google.com/technologies/cookies\" target=\"_blank\" rel=\"noopener\">політикою</a>.</li>" +
      "<li><strong>Оплата:</strong> сторінку оплати надає Stripe на своєму домені й використовує свої cookies, необхідні для безпечної оплати та захисту від шахрайства (<a href=\"https://stripe.com/legal/cookies-policy\" target=\"_blank\" rel=\"noopener\">політика cookies Stripe</a>).</li></ul>" +
      "<p>Збережені дані можна видалити в налаштуваннях браузера.</p>",
    updated: "Останнє оновлення:"
  };
  // В испанской версии тоже указываем, что при расхождениях действует испанский текст
  T.es.terms = T.es.terms.replace("ruso y ucraniano.</p>", "ruso y ucraniano. En caso de discrepancia prevalece la versión en español.</p>");

  /* ======================= ОТРИСОВКА ======================= */
  function render() {
    var tt = T[lang] || T.es;
    document.documentElement.lang = tt.htmlLang;
    document.title = "TEPEMOK · " + tt.title;
    $("l-title").textContent = tt.title;
    $("l-back").textContent = "← " + tt.back;
    var ids = ["legal", "terms", "privacy", "cookies"];
    $("l-toc").innerHTML = ids.map(function (id, i) { return '<a href="#' + id + '">' + esc(tt.toc[i]) + "</a>"; }).join("");
    $("l-draft").hidden = !missing();
    $("l-draft").textContent = tt.draft;
    $("l-body").innerHTML = ids.map(function (id) { return '<section class="panel lsec">' + tokens(tt[id]) + "</section>"; }).join("") +
      '<p class="lupdated">' + esc(tt.updated) + " " + esc(L.updated || "2026-12-17") + "</p>";
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    jump();
  }
  function jump() {
    var h = location.hash.slice(1);
    if (h === "delivery") h = "terms";
    var n = h && document.getElementById(h);
    if (n) n.scrollIntoView();
  }

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.onclick = function () { lang = b.getAttribute("data-lang"); try { localStorage.setItem("lang", lang); } catch (e) {} render(); };
  });
  window.addEventListener("hashchange", jump);
  // Ждём каталог (там данные владельца из админки), чтобы не мигали пометки [ЗАПОЛНИТЬ].
  fetch("data/catalog.json").then(function (r) { return r.json(); }).then(function (c) {
    catalog = c;
    var cl = c.legal || {};
    Object.keys(cl).forEach(function (k) { if (cl[k]) L[k] = cl[k]; });
  }).catch(function () {}).then(render);
})();
