/* Интернет-магазин TEREMOK: каталог, поиск, корзина, оформление заказа.
 * Товары, цены и зоны доставки — в data/catalog.json. */
(function () {
  "use strict";

  var LANGS = ["es", "en", "ru", "uk"];
  var T = {
    es: {
      ageCheck: "Confirmo que tengo 18 años o más", ageNote: "Su cesta contiene alcohol: solo se vende y entrega a mayores de 18 años.", ageNeed: "Confirme que tiene 18 años o más.",
      navDirections: "Cómo llegar", navContacts: "Contacto y horario",
      demoBanner: "Versión de demostración: los productos y precios son de ejemplo. Los pedidos no son reales.",
      search: "Buscar productos…", allCategories: "Todas las categorías", all: "Todos los productos",
      prev: "Anterior", next: "Siguiente", offers: "Ofertas de la semana", news: "Novedades", allBrands: "Todas las marcas",
      sortPopular: "Destacados", sortPriceAsc: "Precio: de menor a mayor", sortPriceDesc: "Precio: de mayor a menor", sortName: "Nombre A–Z",
      items: "productos", nothingFound: "No hemos encontrado nada. Pruebe otra búsqueda.",
      add: "Añadir", perKg: "/kg", newBadge: "Nuevo", saleUntil: "Oferta hasta el", quick: "Vista rápida", brand: "Marca", similar: "Productos similares",
      cart: "Cesta", cartEmpty: "La cesta está vacía", subtotal: "Subtotal", toCheckout: "Realizar pedido",
      minOrder: "Pedido mínimo para entrega a domicilio:", weightNote: "El precio final de los productos a peso puede variar ligeramente.",
      checkout: "Realizar pedido", backToShop: "← Volver a la tienda", howToGet: "Entrega",
      delivery: "Entrega a domicilio", pickup: "Recoger en tienda", street: "Calle, número, piso", postal: "Código postal", city: "Ciudad",
      date: "Fecha", time: "Hora", contacts: "Sus datos", name: "Nombre", phone: "Teléfono", comment: "Comentario para el pedido",
      payment: "Pago", payOnline: "Tarjeta online", payCourier: "Al recibir", payCourierNote: "Efectivo o tarjeta al mensajero / en tienda",
      terms: "Acepto las condiciones de venta y la política de privacidad", pay: "Pagar", order: "Confirmar pedido",
      vatOf: "de ello, IVA", pricesVat: "Todos los precios incluyen IVA.", deliveryFee: "Entrega", free: "Gratis", total: "Total", freeFrom: "Entrega gratis desde", zone: "Zona:",
      noZone: "Lo sentimos, todavía no entregamos en este código postal. Puede recoger el pedido en la tienda.",
      pickupAt: "Recogida en: C. José Gutiérrez Petén, 45, Alicante",
      fillAll: "Rellene los campos obligatorios.", belowMin: "La suma mínima para entrega es",
      thanks: "¡Gracias por su pedido!", doneText: "Le llamaremos para confirmar el pedido y la hora de entrega.",
      paidText: "Pago recibido. Le llamaremos para confirmar la hora de entrega.",
      demoText: "Versión de demostración: el pago con tarjeta todavía no está conectado, así que este pedido no se ha pagado ni enviado.",
      sendError: "No se pudo enviar el pedido. Inténtelo de nuevo o llámenos.",
      aboutShop: "Sobre la tienda", deliveryTerms: "Entrega y devoluciones", privacy: "Privacidad"
    },
    en: {
      navDirections: "How to get here", navContacts: "Contact and opening hours",
      demoBanner: "Demo version: products and prices are examples. Orders are not real.",
      search: "Search products…", allCategories: "All categories", all: "All products",
      prev: "Previous", next: "Next", offers: "Deals of the week", news: "New arrivals", allBrands: "All brands",
      sortPopular: "Featured", sortPriceAsc: "Price: low to high", sortPriceDesc: "Price: high to low", sortName: "Name A–Z",
      items: "products", nothingFound: "Nothing found. Try another search.",
      add: "Add", perKg: "/kg", newBadge: "New", saleUntil: "Offer until", quick: "Quick view", brand: "Brand", similar: "Similar products",
      cart: "Basket", cartEmpty: "Your basket is empty", subtotal: "Subtotal", toCheckout: "Checkout",
      minOrder: "Minimum order for home delivery:", weightNote: "The final price of items sold by weight may vary slightly.",
      checkout: "Checkout", backToShop: "← Back to the shop", howToGet: "Delivery",
      delivery: "Home delivery", pickup: "Pick up in store", street: "Street, number, flat", postal: "Postcode", city: "City",
      date: "Date", time: "Time", contacts: "Your details", name: "Name", phone: "Phone", comment: "Order notes",
      payment: "Payment", payOnline: "Card online", payCourier: "On delivery", payCourierNote: "Cash or card to the courier / in store",
      terms: "I accept the terms of sale and the privacy policy", pay: "Pay", order: "Confirm order",
      vatOf: "incl. VAT (IVA)", pricesVat: "All prices include VAT (IVA).", deliveryFee: "Delivery", free: "Free", total: "Total", freeFrom: "Free delivery from", zone: "Zone:",
      noZone: "Sorry, we don't deliver to this postcode yet. You can pick up your order in the store.",
      pickupAt: "Pick up at: C. José Gutiérrez Petén, 45, Alicante",
      fillAll: "Please fill in the required fields.", belowMin: "The minimum amount for delivery is",
      thanks: "Thank you for your order!", doneText: "We'll call you to confirm the order and the delivery time.",
      paidText: "Payment received. We'll call you to confirm the delivery time.",
      demoText: "Demo version: card payment isn't connected yet, so this order has not been paid or sent.",
      sendError: "The order couldn't be sent. Please try again or call us.",
      aboutShop: "About the shop", deliveryTerms: "Delivery and returns", privacy: "Privacy",
      ageCheck: "I confirm that I am 18 or older", ageNote: "Your basket contains alcohol: it is only sold and delivered to adults (18+).", ageNeed: "Please confirm that you are 18 or older."
    },
    ru: {
      ageCheck: "Подтверждаю, что мне 18 лет или больше", ageNote: "В корзине есть алкоголь: он продаётся и доставляется только совершеннолетним (18+).", ageNeed: "Подтвердите, что вам 18 лет или больше.",
      navDirections: "Как добраться", navContacts: "Контакты и часы работы",
      demoBanner: "Демо-версия: товары и цены для примера. Заказы не настоящие.",
      search: "Поиск товаров…", allCategories: "Все категории", all: "Все товары",
      prev: "Назад", next: "Вперёд", offers: "Акции недели", news: "Новинки", allBrands: "Все бренды",
      sortPopular: "Рекомендуемые", sortPriceAsc: "Сначала дешевле", sortPriceDesc: "Сначала дороже", sortName: "По названию",
      items: "товаров", nothingFound: "Ничего не нашлось. Попробуйте другой запрос.",
      add: "В корзину", perKg: "/кг", newBadge: "Новинка", saleUntil: "Акция до", quick: "Быстрый просмотр", brand: "Бренд", similar: "Похожие товары",
      cart: "Корзина", cartEmpty: "Корзина пуста", subtotal: "Товары", toCheckout: "Оформить заказ",
      minOrder: "Минимальный заказ для доставки:", weightNote: "Цена весовых товаров может немного измениться после взвешивания.",
      checkout: "Оформление заказа", backToShop: "← Назад в магазин", howToGet: "Получение",
      delivery: "Доставка на дом", pickup: "Самовывоз", street: "Улица, дом, квартира", postal: "Индекс", city: "Город",
      date: "Дата", time: "Время", contacts: "Ваши данные", name: "Имя", phone: "Телефон", comment: "Комментарий к заказу",
      payment: "Оплата", payOnline: "Картой онлайн", payCourier: "При получении", payCourierNote: "Наличными или картой курьеру / в магазине",
      terms: "Согласен с условиями продажи и политикой конфиденциальности", pay: "Оплатить", order: "Подтвердить заказ",
      vatOf: "в т.ч. IVA", pricesVat: "Все цены указаны с IVA (НДС).", deliveryFee: "Доставка", free: "Бесплатно", total: "Итого", freeFrom: "Бесплатная доставка от", zone: "Зона:",
      noZone: "К сожалению, по этому индексу мы пока не доставляем. Можно забрать заказ в магазине.",
      pickupAt: "Самовывоз: C. José Gutiérrez Petén, 45, Аликанте",
      fillAll: "Заполните обязательные поля.", belowMin: "Минимальная сумма для доставки —",
      thanks: "Спасибо за заказ!", doneText: "Мы позвоним, чтобы подтвердить заказ и время доставки.",
      paidText: "Оплата получена. Мы позвоним, чтобы подтвердить время доставки.",
      demoText: "Демо-версия: оплата картой пока не подключена, поэтому этот заказ не оплачен и не отправлен.",
      sendError: "Не удалось отправить заказ. Попробуйте ещё раз или позвоните нам.",
      aboutShop: "О магазине", deliveryTerms: "Доставка и возврат", privacy: "Конфиденциальность"
    },
    uk: {
      ageCheck: "Підтверджую, що мені 18 років або більше", ageNote: "У кошику є алкоголь: він продається й доставляється лише повнолітнім (18+).", ageNeed: "Підтвердьте, що вам 18 років або більше.",
      navDirections: "Як дістатися", navContacts: "Контакти та години роботи",
      demoBanner: "Демо-версія: товари та ціни для прикладу. Замовлення не справжні.",
      search: "Пошук товарів…", allCategories: "Усі категорії", all: "Усі товари",
      prev: "Назад", next: "Вперед", offers: "Акції тижня", news: "Новинки", allBrands: "Усі бренди",
      sortPopular: "Рекомендовані", sortPriceAsc: "Спочатку дешевші", sortPriceDesc: "Спочатку дорожчі", sortName: "За назвою",
      items: "товарів", nothingFound: "Нічого не знайдено. Спробуйте інший запит.",
      add: "У кошик", perKg: "/кг", newBadge: "Новинка", saleUntil: "Акція до", quick: "Швидкий перегляд", brand: "Бренд", similar: "Схожі товари",
      cart: "Кошик", cartEmpty: "Кошик порожній", subtotal: "Товари", toCheckout: "Оформити замовлення",
      minOrder: "Мінімальне замовлення для доставки:", weightNote: "Ціна вагових товарів може трохи змінитися після зважування.",
      checkout: "Оформлення замовлення", backToShop: "← Назад до магазину", howToGet: "Отримання",
      delivery: "Доставка додому", pickup: "Самовивіз", street: "Вулиця, будинок, квартира", postal: "Індекс", city: "Місто",
      date: "Дата", time: "Час", contacts: "Ваші дані", name: "Ім'я", phone: "Телефон", comment: "Коментар до замовлення",
      payment: "Оплата", payOnline: "Карткою онлайн", payCourier: "При отриманні", payCourierNote: "Готівкою або карткою кур'єру / в магазині",
      terms: "Погоджуюся з умовами продажу та політикою конфіденційності", pay: "Сплатити", order: "Підтвердити замовлення",
      vatOf: "у т.ч. IVA", pricesVat: "Усі ціни вказані з IVA (ПДВ).", deliveryFee: "Доставка", free: "Безкоштовно", total: "Разом", freeFrom: "Безкоштовна доставка від", zone: "Зона:",
      noZone: "На жаль, за цим індексом ми поки не доставляємо. Можна забрати замовлення в магазині.",
      pickupAt: "Самовивіз: C. José Gutiérrez Petén, 45, Аліканте",
      fillAll: "Заповніть обов'язкові поля.", belowMin: "Мінімальна сума для доставки —",
      thanks: "Дякуємо за замовлення!", doneText: "Ми зателефонуємо, щоб підтвердити замовлення та час доставки.",
      paidText: "Оплату отримано. Ми зателефонуємо, щоб підтвердити час доставки.",
      demoText: "Демо-версія: оплату карткою ще не підключено, тому це замовлення не сплачене й не надіслане.",
      sendError: "Не вдалося надіслати замовлення. Спробуйте ще раз або зателефонуйте нам.",
      aboutShop: "Про магазин", deliveryTerms: "Доставка та повернення", privacy: "Конфіденційність"
    }
  };

  var lang = pickLang();
  var C = null; // каталог
  var byId = {};
  var state = { cat: null, q: "", brand: "", sort: "popular" };
  var cart = loadCart();

  function $(id) { return document.getElementById(id); }
  function t(k) { return (T[lang] || T.es)[k]; }
  function loc(o) { return o ? (o[lang] || o.es || "") : ""; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function money(c) { return (Math.round(c) / 100).toLocaleString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : lang === "en" ? "en-IE" : "es-ES", { style: "currency", currency: "EUR" }); }
  function shortDate(iso) { var d = iso.split("-"); return d[2] + "." + d[1]; }
  // Сегодняшняя дата в Испании (ГГГГ-ММ-ДД), по ней заканчиваются акции.
  function today() { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date()); }
  function norm(s) { return (s || "").toLowerCase().replace(/ё/g, "е").normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) >= 0) return q;
    if (window.isBot) return "es";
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

  /* ---------- корзина ---------- */
  function loadCart() { try { return JSON.parse(localStorage.getItem("cart") || "{}"); } catch (e) { return {}; } }
  function saveCart() { try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {} }
  function step(p) { return p.unit === "kg" ? 0.25 : 1; }
  function qtyLabel(p, q) { return p.unit === "kg" ? (q.toLocaleString(lang) + " kg") : String(q); }
  function setQty(id, q) {
    var p = byId[id]; if (!p) return;
    q = Math.round(q / step(p)) * step(p);
    if (q <= 0) delete cart[id]; else cart[id] = q;
    saveCart(); renderCartBadge(); renderCart(); refreshQtyControls(id);
    if (!$("view-checkout").hidden) renderSummary();
  }
  function cartLines() {
    return Object.keys(cart).filter(function (id) { return byId[id]; }).map(function (id) {
      var p = byId[id]; return { p: p, q: cart[id], sum: Math.round(p.price * cart[id]) };
    });
  }
  function hasAdult() { return cartLines().some(function (l) { return l.p.adult; }); }
  function ivaRate(p) {
    if (p.iva != null) return p.iva;
    for (var c = catById(p.cat); c; c = c.parent ? catById(c.parent) : null) if (c.iva != null) return c.iva;
    return C.ivaDefault != null ? C.ivaDefault : 21;
  }
  function ivaPart(gross, r) { return gross - Math.round(gross / (1 + r / 100)); }
  function ivaRows(fee) {
    var m = {};
    cartLines().forEach(function (l) { var r = ivaRate(l.p); m[r] = (m[r] || 0) + ivaPart(l.sum, r); });
    if (fee) { var r = C.delivery.iva != null ? C.delivery.iva : 21; m[r] = (m[r] || 0) + ivaPart(fee, r); }
    return Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).map(function (r) { return { rate: r, amount: m[r] }; });
  }
  function subtotal() { return cartLines().reduce(function (s, l) { return s + l.sum; }, 0); }

  /* ---------- каталог ---------- */
  function childrenOf(id) { return C.categories.filter(function (c) { return (c.parent || null) === id; }); }
  function catAndDescendants(id) {
    var out = [id]; childrenOf(id).forEach(function (c) { out = out.concat(catAndDescendants(c.id)); }); return out;
  }
  function catById(id) { return C.categories.filter(function (c) { return c.id === id; })[0]; }

  function filtered() {
    var list = C.products.slice();
    if (state.cat) { var ids = catAndDescendants(state.cat); list = list.filter(function (p) { return ids.indexOf(p.cat) >= 0; }); }
    if (state.q) {
      var q = norm(state.q);
      list = list.filter(function (p) {
        return norm([p.name.es, p.name.en, p.name.ru, p.name.uk, p.brand].join(" ")).indexOf(q) >= 0;
      });
    }
    if (state.brand) list = list.filter(function (p) { return p.brand === state.brand; });
    if (state.sort === "priceAsc") list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === "priceDesc") list.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === "name") list.sort(function (a, b) { return loc(a.name).localeCompare(loc(b.name), lang); });
    return list;
  }

  function priceBlock(p) {
    var box = el("div", "price");
    box.appendChild(el("span", "price__now" + (p.oldPrice ? " price__now--sale" : ""), money(p.price) + (p.unit === "kg" ? t("perKg") : "")));
    if (p.oldPrice) box.appendChild(el("s", "price__old", money(p.oldPrice)));
    if (p.oldPrice && p.saleUntil) box.appendChild(el("span", "price__until", t("saleUntil") + " " + shortDate(p.saleUntil)));
    return box;
  }

  function qtyControl(p) {
    var wrap = el("div", "qty"); wrap.setAttribute("data-qty", p.id);
    fillQty(wrap, p); return wrap;
  }
  function fillQty(wrap, p) {
    wrap.innerHTML = "";
    var q = cart[p.id] || 0;
    if (!q) {
      var add = el("button", "btn btn--primary btn--sm", t("add")); add.type = "button";
      add.onclick = function () { setQty(p.id, step(p) * (p.unit === "kg" ? 2 : 1)); };
      wrap.appendChild(add); return;
    }
    var minus = el("button", "qty__btn", "−"), plus = el("button", "qty__btn", "+");
    minus.type = plus.type = "button";
    minus.setAttribute("aria-label", "−"); plus.setAttribute("aria-label", "+");
    minus.onclick = function () { setQty(p.id, q - step(p)); };
    plus.onclick = function () { setQty(p.id, q + step(p)); };
    wrap.appendChild(minus); wrap.appendChild(el("span", "qty__val", qtyLabel(p, q))); wrap.appendChild(plus);
  }
  function refreshQtyControls(id) {
    document.querySelectorAll('[data-qty="' + id + '"]').forEach(function (w) { fillQty(w, byId[id]); });
  }

  function productCard(p) {
    var card = el("article", "pcard");
    var media = el("button", "pcard__media"); media.type = "button"; media.setAttribute("aria-label", t("quick"));
    if (p.photo) { var img = el("img"); img.src = p.photo; img.alt = ""; img.loading = "lazy"; media.appendChild(img); }
    else media.appendChild(el("span", "pcard__emoji", p.emoji || "🛒"));
    if (p.new) media.appendChild(el("span", "badge badge--new", t("newBadge")));
    if (p.oldPrice) media.appendChild(el("span", "badge badge--sale", "−" + Math.round(100 - p.price * 100 / p.oldPrice) + "%"));
    if (p.adult) media.appendChild(el("span", "badge badge--adult", "18+"));
    media.onclick = function () { openQuick(p); };
    card.appendChild(media);
    var body = el("div", "pcard__body");
    body.appendChild(el("div", "pcard__brand", p.brand));
    var title = el("h3", "pcard__title", loc(p.name)); title.onclick = function () { openQuick(p); };
    body.appendChild(title);
    body.appendChild(el("div", "pcard__pack", p.pack || (p.unit === "kg" ? "1 kg" : "")));
    var foot = el("div", "pcard__foot");
    foot.appendChild(priceBlock(p)); foot.appendChild(qtyControl(p));
    body.appendChild(foot);
    card.appendChild(body);
    return card;
  }

  function renderCats() {
    var nav = $("cat-tree"); nav.innerHTML = "";
    var ul = el("ul", "tree");
    function item(c, depth) {
      var li = el("li");
      var a = el("a", "tree__link" + (state.cat === (c ? c.id : null) ? " is-active" : ""), c ? ((c.icon ? c.icon + " " : "") + loc(c.name)) : t("all"));
      a.href = c ? "#cat=" + c.id : "#";
      li.appendChild(a);
      if (c) {
        var kids = childrenOf(c.id);
        var open = state.cat && catAndDescendants(c.id).indexOf(state.cat) >= 0;
        if (kids.length && open) {
          var sub = el("ul", "tree__sub");
          kids.forEach(function (k) { sub.appendChild(item(k, depth + 1)); });
          li.appendChild(sub);
        }
      }
      return li;
    }
    ul.appendChild(item(null, 0));
    childrenOf(null).forEach(function (c) { ul.appendChild(item(c, 0)); });
    nav.appendChild(ul);
  }

  function row(title, list) {
    var sec = el("section", "row");
    var head = el("div", "row__head");
    head.appendChild(el("h2", null, title));
    var grid = el("div", "products products--row");
    list.forEach(function (p) { grid.appendChild(productCard(p)); });
    var nav = el("div", "row__nav");
    function arrow(dir) {
      var b = el("button", "row__arrow", dir < 0 ? "‹" : "›");
      b.type = "button"; b.setAttribute("aria-label", t(dir < 0 ? "prev" : "next"));
      b.addEventListener("click", function () {
        var card = grid.firstElementChild, gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
        var step = card ? card.getBoundingClientRect().width + gap : grid.clientWidth;
        var n = Math.max(1, Math.floor((grid.clientWidth + gap) / step));
        grid.scrollBy({ left: dir * step * n, behavior: "smooth" });
      });
      nav.appendChild(b); return b;
    }
    var prev = arrow(-1), next = arrow(1);
    function sync() {
      var max = grid.scrollWidth - grid.clientWidth - 2;
      prev.disabled = grid.scrollLeft <= 2; next.disabled = grid.scrollLeft >= max;
      nav.hidden = max <= 0;
    }
    grid.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    requestAnimationFrame(sync);
    head.appendChild(nav);
    sec.appendChild(head); sec.appendChild(grid); return sec;
  }

  function renderHome() {
    var box = $("home-blocks"); box.innerHTML = "";
    if (state.cat || state.q || state.brand) return;
    var offers = C.products.filter(function (p) { return p.oldPrice; });
    var news = C.products.filter(function (p) { return p.new; });
    var tiles = el("div", "tiles");
    childrenOf(null).forEach(function (c) {
      var a = el("a", "tile"); a.href = "#cat=" + c.id;
      a.appendChild(el("span", "tile__icon", c.icon || "🛒")); a.appendChild(el("span", "tile__name", loc(c.name)));
      tiles.appendChild(a);
    });
    box.appendChild(tiles);
    if (offers.length) box.appendChild(row(t("offers"), offers.slice(0, 8)));
    if (news.length) box.appendChild(row(t("news"), news.slice(0, 8)));
  }

  function renderList() {
    var list = filtered();
    var c = state.cat && catById(state.cat);
    $("list-title").textContent = state.q ? "«" + state.q + "»" : (c ? loc(c.name) : t("all"));
    $("list-count").textContent = list.length + " " + t("items");
    var grid = $("products"); grid.innerHTML = "";
    list.forEach(function (p) { grid.appendChild(productCard(p)); });
    $("empty").hidden = list.length > 0;
  }

  function renderTools() {
    var sort = $("sort"); sort.innerHTML = "";
    [["popular", "sortPopular"], ["priceAsc", "sortPriceAsc"], ["priceDesc", "sortPriceDesc"], ["name", "sortName"]].forEach(function (o) {
      var op = el("option", null, t(o[1])); op.value = o[0]; sort.appendChild(op);
    });
    sort.value = state.sort;
    var bf = $("brand-filter"); bf.innerHTML = "";
    var all = el("option", null, t("allBrands")); all.value = ""; bf.appendChild(all);
    var brands = {}; C.products.forEach(function (p) { brands[p.brand] = 1; });
    Object.keys(brands).sort().forEach(function (b) { var o = el("option", null, b); o.value = b; bf.appendChild(o); });
    bf.value = state.brand;
    $("search").placeholder = t("search");
  }

  /* ---------- быстрый просмотр ---------- */
  function openQuick(p) {
    var d = $("quick"); d.innerHTML = "";
    var close = el("button", "iconbtn quick__close", "✕"); close.type = "button"; close.onclick = function () { d.close(); };
    d.appendChild(close);
    var inner = el("div", "quick__inner");
    var media = el("div", "quick__media");
    if (p.photo) { var img = el("img"); img.src = p.photo; img.alt = ""; media.appendChild(img); }
    else media.appendChild(el("span", "pcard__emoji", p.emoji || "🛒"));
    inner.appendChild(media);
    var info = el("div", "quick__info");
    info.appendChild(el("div", "pcard__brand", t("brand") + ": " + p.brand));
    info.appendChild(el("h2", null, loc(p.name)));
    if (p.pack) info.appendChild(el("p", "muted", p.pack));
    if (p.desc) info.appendChild(el("p", null, loc(p.desc)));
    info.appendChild(priceBlock(p));
    info.appendChild(qtyControl(p));
    if (p.unit === "kg") info.appendChild(el("p", "hint", t("weightNote")));
    inner.appendChild(info);
    d.appendChild(inner);
    var similar = C.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
    if (similar.length) d.appendChild(row(t("similar"), similar));
    d.showModal ? d.showModal() : d.setAttribute("open", "");
  }

  /* ---------- корзина (панель) ---------- */
  function renderCartBadge() {
    var n = Object.keys(cart).length;
    $("cart-count").textContent = n; $("cart-count").hidden = !n;
    $("cart-sum").textContent = money(subtotal());
  }
  function renderCart() {
    var box = $("cart-items"); box.innerHTML = "";
    var lines = cartLines();
    if (!lines.length) { box.appendChild(el("p", "empty", t("cartEmpty"))); $("cart-foot").innerHTML = ""; return; }
    lines.forEach(function (l) {
      var r = el("div", "cline");
      r.appendChild(el("span", "cline__emoji", l.p.emoji || "🛒"));
      var mid = el("div", "cline__mid");
      mid.appendChild(el("div", "cline__name", loc(l.p.name)));
      mid.appendChild(el("div", "muted small", money(l.p.price) + (l.p.unit === "kg" ? t("perKg") : "")));
      mid.appendChild(qtyControl(l.p));
      r.appendChild(mid);
      r.appendChild(el("strong", "cline__sum", money(l.sum)));
      box.appendChild(r);
    });
    var foot = $("cart-foot"); foot.innerHTML = "";
    var tot = el("div", "totrow"); tot.appendChild(el("span", null, t("subtotal"))); tot.appendChild(el("strong", null, money(subtotal())));
    foot.appendChild(tot);
    foot.appendChild(el("p", "hint", t("minOrder") + " " + money(C.delivery.minOrder)));
    foot.appendChild(el("p", "hint", t("pricesVat")));
    var go = el("a", "btn btn--primary btn--wide", t("toCheckout")); go.href = "#checkout";
    go.onclick = function () { closeCart(); };
    foot.appendChild(go);
  }
  function openCart() { renderCart(); $("cart").classList.add("is-open"); $("cart").setAttribute("aria-hidden", "false"); $("overlay").hidden = false; }
  function closeCart() { $("cart").classList.remove("is-open"); $("cart").setAttribute("aria-hidden", "true"); $("overlay").hidden = true; document.body.classList.remove("cats-open"); }

  /* ---------- оформление ---------- */
  function form() { return $("checkout-form"); }
  function zoneFor(postal) {
    var best = null, len = 0;
    C.delivery.zones.forEach(function (z) {
      z.postalPrefixes.forEach(function (pre) { if (postal.indexOf(pre) === 0 && pre.length > len) { best = z; len = pre.length; } });
    });
    return best;
  }
  function deliveryInfo() {
    var f = form();
    if (f.method.value === "pickup") return { fee: 0, ok: true };
    var postal = (f.postal.value || "").trim();
    if (postal.length < 5) return { fee: null, ok: false };
    var z = zoneFor(postal);
    if (!z) return { fee: null, ok: false, noZone: true };
    var sub = subtotal();
    return { zone: z, fee: sub >= z.freeFrom ? 0 : z.fee, ok: true };
  }
  function renderSummary() {
    var s = $("summary"); s.innerHTML = "";
    s.appendChild(el("h2", null, t("cart")));
    cartLines().forEach(function (l) {
      var r = el("div", "srow"); r.appendChild(el("span", null, loc(l.p.name) + " × " + qtyLabel(l.p, l.q))); r.appendChild(el("span", null, money(l.sum))); s.appendChild(r);
    });
    var d = deliveryInfo(), f = form();
    var r1 = el("div", "srow srow--line"); r1.appendChild(el("span", null, t("subtotal"))); r1.appendChild(el("span", null, money(subtotal()))); s.appendChild(r1);
    var r2 = el("div", "srow"); r2.appendChild(el("span", null, t("deliveryFee")));
    r2.appendChild(el("span", null, d.fee === 0 ? t("free") : d.fee == null ? "—" : money(d.fee))); s.appendChild(r2);
    var r3 = el("div", "srow srow--total"); r3.appendChild(el("span", null, t("total"))); r3.appendChild(el("strong", null, money(subtotal() + (d.fee || 0)))); s.appendChild(r3);
    ivaRows(d.fee || 0).forEach(function (v) {
      var r = el("div", "srow srow--vat"); r.appendChild(el("span", null, t("vatOf") + " " + v.rate + "%")); r.appendChild(el("span", null, money(v.amount))); s.appendChild(r);
    });

    var hint = $("zone-hint");
    hint.textContent = d.noZone ? t("noZone") : d.zone ? t("zone") + " " + loc(d.zone.name) + ". " + t("freeFrom") + " " + money(d.zone.freeFrom) + "." : "";
    hint.classList.toggle("error", !!d.noZone);
    var isDel = f.method.value === "delivery";
    $("delivery-fields").hidden = !isDel; $("pickup-hint").hidden = isDel;
    f.street.required = f.postal.required = f.city.required = isDel;
    var adult = hasAdult(); $("age-wrap").hidden = !adult; f.age.required = adult;
    $("submit-order").textContent = (f.pay.value === "online" ? t("pay") : t("order")) + " · " + money(subtotal() + (d.fee || 0));
  }
  function setupCheckout() {
    var f = form();
    var slot = $("slot"); slot.innerHTML = "";
    C.delivery.slots.forEach(function (s) { var o = el("option", null, s); o.value = s; slot.appendChild(o); });
    var tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    f.date.min = new Date().toISOString().slice(0, 10);
    if (!f.date.value) f.date.value = tomorrow;
    $("pickup-hint").textContent = t("pickupAt");
    ["input", "change"].forEach(function (ev) { f.addEventListener(ev, renderSummary); });
    f.addEventListener("submit", submitOrder);
  }
  function showError(msg) { var e = $("form-error"); e.textContent = msg; e.hidden = !msg; }
  function submitOrder(ev) {
    ev.preventDefault();
    var f = form(); showError("");
    if (!f.checkValidity()) { showError(t("fillAll")); f.reportValidity && f.reportValidity(); return; }
    if (hasAdult() && !f.age.checked) { showError(t("ageNeed")); return; }
    var d = deliveryInfo();
    if (!d.ok) { showError(d.noZone ? t("noZone") : t("fillAll")); return; }
    if (f.method.value === "delivery" && subtotal() < C.delivery.minOrder) { showError(t("belowMin") + " " + money(C.delivery.minOrder)); return; }
    var payload = {
      lang: lang,
      items: cartLines().map(function (l) { return { id: l.p.id, qty: l.q }; }),
      method: f.method.value, pay: f.pay.value,
      address: { street: f.street.value, postal: f.postal.value, city: f.city.value },
      date: f.date.value, slot: f.slot.value,
      customer: { name: f.name.value, phone: f.phone.value, email: f.email.value },
      comment: f.comment.value,
      adultConfirmed: hasAdult() ? f.age.checked : false
    };
    var btn = $("submit-order"); btn.disabled = true;
    fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) {
        if (r.status === 404 || r.status === 405 || r.status === 501) return { demo: true };
        return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; });
      })
      .then(function (j) {
        if (j.url) { location.href = j.url; return; }
        finish(j.demo ? t("demoText") : t("doneText"));
      })
      .catch(function (e) {
        btn.disabled = false;
        if (location.protocol === "file:") finish(t("demoText")); else showError(t("sendError"));
      });
  }
  function finish(text) {
    cart = {}; saveCart(); renderCartBadge();
    $("done-text").textContent = text; location.hash = "done";
  }

  /* ---------- маршруты ---------- */
  function route() {
    var h = location.hash.slice(1);
    var params = new URLSearchParams(location.search);
    if (params.get("paid") === "1") { cart = {}; saveCart(); $("done-text").textContent = t("paidText"); history.replaceState(null, "", "shop.html#done"); h = "done"; }
    $("view-catalog").hidden = h === "checkout" || h === "done";
    $("view-checkout").hidden = h !== "checkout";
    $("view-done").hidden = h !== "done";
    if (h === "checkout") {
      if (!cartLines().length) { location.hash = ""; return; }
      renderSummary();
    } else if (h !== "done") {
      state.cat = h.indexOf("cat=") === 0 ? h.slice(4) : null;
      renderCats(); renderHome(); renderList();
    }
    closeCart(); window.scrollTo(0, 0);
  }

  function applyLang() {
    document.documentElement.lang = lang;
    if (window.applySeo) window.applySeo("shop", lang);
    // Плашка «демо» больше не показывается (решение 2026-12-17). Флаг demo в catalog.json
    // теперь влияет только на пометку «ТЕСТ» в Telegram.
    var db = $("demo-banner"); if (db) db.hidden = true;
    var pb = $("promo-banner");
    if (pb) {
      var pr = C.promo, txt = pr && pr.text && (pr.text[lang] || pr.text.es || pr.text.ru || pr.text.en || pr.text.uk);
      pb.hidden = !txt || (pr.until && today() > pr.until);
      pb.textContent = txt ? "🏷️ " + txt : "";
    }
    document.querySelectorAll("[data-t]").forEach(function (n) { n.textContent = t(n.getAttribute("data-t")); });
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    renderTools(); renderCartBadge(); renderCart(); route();
  }

  function bind() {
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.onclick = function () { lang = b.getAttribute("data-lang"); try { localStorage.setItem("lang", lang); } catch (e) {} applyLang(); };
    });
    $("open-cart").onclick = openCart; $("close-cart").onclick = closeCart; $("overlay").onclick = closeCart;
    $("open-cats").onclick = function () { document.body.classList.add("cats-open"); $("overlay").hidden = false; };
    $("close-cats").onclick = closeCart;
    $("cat-tree").addEventListener("click", function (e) { if (e.target.closest("a")) document.body.classList.remove("cats-open"); });
    $("search-form").onsubmit = function (e) { e.preventDefault(); };
    $("search").oninput = function () {
      state.q = this.value.trim();
      if (location.hash === "#checkout" || location.hash === "#done") location.hash = "";
      renderHome(); renderList();
    };
    $("sort").onchange = function () { state.sort = this.value; renderList(); };
    $("brand-filter").onchange = function () { state.brand = this.value; renderHome(); renderList(); };
    $("back-to-shop").onclick = function (e) { e.preventDefault(); location.hash = ""; };
    $("quick").addEventListener("click", function (e) { if (e.target === this) this.close(); });
    $("quick").addEventListener("click", function (e) { if (e.target.closest(".pcard__media, .pcard__title") && this.open) this.close(); }, true);
    window.addEventListener("hashchange", route);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCart(); });
  }

  fetch("data/catalog.json").then(function (r) { return r.json(); }).then(function (data) {
    C = data;
    var d = today();
    C.products.forEach(function (p) {
      // Акция закончилась — снова обычная цена (так же считает сервер при заказе).
      if (p.oldPrice && p.saleUntil && d > p.saleUntil) { p.price = p.oldPrice; delete p.oldPrice; delete p.saleUntil; }
      byId[p.id] = p;
    });
    Object.keys(cart).forEach(function (id) { if (!byId[id]) delete cart[id]; });
    bind(); setupCheckout(); applyLang();
  });
})();
