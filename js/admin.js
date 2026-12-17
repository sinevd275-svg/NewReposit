// Админ-панель магазина: фото, цены, акции, минимальный заказ и доставка.
// Правки копятся в браузере и уходят на сайт одной кнопкой «Опубликовать»
// (сервер: functions/api/admin/catalog.js, он сохраняет каталог в GitHub).
(function () {
  "use strict";

  var API = "/api/admin/catalog";
  var LANGS = [["ru", "Русский"], ["es", "Español"], ["en", "English"], ["uk", "Українська"]];
  var pass = "";
  var C = null;        // каталог, каким он опубликован
  var E = {};          // правки по товарам: id → { regular, saleOn, sale, until, isNew, photo }
  var photos = {};     // новые фото: путь → data URL
  var D = null;        // правки доставки
  var P = null;        // правки объявления
  var catById = {};

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function euro(c) { return c == null ? "" : (c / 100).toFixed(2).replace(".", ","); }
  // «3,49» / «3.49» / «3» → 349 центов; null, если не похоже на цену.
  function cents(s) {
    s = String(s).trim().replace(/\s|€/g, "").replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    return Math.round(parseFloat(s) * 100);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function today() { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date()); }
  function shortDate(iso) { var d = iso.split("-"); return d[2] + "." + d[1] + "." + d[0]; }

  function toast(text, bad) {
    var t = $("toast"); t.textContent = text; t.className = "toast" + (bad ? " bad" : ""); t.hidden = false;
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.hidden = true; }, bad ? 7000 : 5000);
  }

  function api(method, body) {
    return fetch(API, {
      method: method,
      headers: Object.assign({ Authorization: "Bearer " + pass }, body ? { "Content-Type": "application/json" } : {}),
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.error || "HTTP " + r.status); e.status = r.status; throw e; }
        return j;
      });
    });
  }

  function explain(e) {
    if (e.status === 401) return "Неверный пароль.";
    if (e.status === 501) return "Админка ещё не настроена на сервере: нужны переменные ADMIN_PASSWORD и GITHUB_TOKEN.";
    if (e.status === 404 || e.status === 405) return "Сервер админки недоступен (страница открыта не с сайта на Cloudflare?).";
    return "Ошибка: " + e.message;
  }

  // ---------- состояние ----------

  function load(catalog) {
    C = catalog; E = {}; photos = {}; catById = {};
    C.categories.forEach(function (c) { catById[c.id] = c; });
    C.products.forEach(function (p) {
      E[p.id] = {
        regular: p.oldPrice || p.price, saleOn: !!p.oldPrice, sale: p.oldPrice ? p.price : null,
        until: p.oldPrice && p.saleUntil || "", isNew: !!p.new, photo: p.photo || "",
      };
    });
    D = { minOrder: C.delivery.minOrder, zones: {} };
    C.delivery.zones.forEach(function (z) { D.zones[z.id] = { fee: z.fee, freeFrom: z.freeFrom }; });
    P = { text: clone((C.promo && C.promo.text) || {}), until: (C.promo && C.promo.until) || "" };
  }

  // Что получится у товара после правки (те же поля, что в каталоге).
  function result(id) {
    var e = E[id];
    var on = e.saleOn && e.sale != null && e.regular != null && e.sale < e.regular;
    return {
      price: on ? e.sale : e.regular,
      oldPrice: on ? e.regular : null,
      saleUntil: on && e.until ? e.until : null,
      new: e.isNew, photo: e.photo || null,
    };
  }
  function productChanged(p) {
    var r = result(p.id);
    return r.price !== p.price || r.oldPrice !== (p.oldPrice || null) || r.saleUntil !== ((p.oldPrice && p.saleUntil) || null) ||
      r.new !== !!p.new || r.photo !== (p.photo || null);
  }
  function deliveryChanged() {
    return D.minOrder !== C.delivery.minOrder || C.delivery.zones.some(function (z) {
      return D.zones[z.id].fee !== z.fee || D.zones[z.id].freeFrom !== z.freeFrom;
    });
  }
  function promoChanged() {
    var old = (C.promo && C.promo.text) || {};
    return LANGS.some(function (l) { return (P.text[l[0]] || "").trim() !== (old[l[0]] || ""); }) ||
      P.until !== ((C.promo && C.promo.until) || "");
  }
  function errors() {
    var n = 0;
    C.products.forEach(function (p) {
      var e = E[p.id];
      if (e.regular == null || e.regular < 1) n++;
      else if (e.saleOn && (e.sale == null || e.sale >= e.regular)) n++;
    });
    if (D.minOrder == null) n++;
    Object.keys(D.zones).forEach(function (k) { if (D.zones[k].fee == null || D.zones[k].freeFrom == null) n++; });
    return n;
  }

  function refreshBar() {
    var prods = C.products.filter(productChanged).length;
    var parts = [];
    if (prods) parts.push("товаров изменено: " + prods);
    if (deliveryChanged()) parts.push("доставка");
    if (promoChanged()) parts.push("объявление");
    var bad = errors();
    $("bar").hidden = !parts.length;
    $("bar-text").textContent = bad ? "Исправьте поля, выделенные красным (" + bad + ")" : "Не опубликовано: " + parts.join(", ");
    $("publish").disabled = !!bad;
  }

  // ---------- товары ----------

  function catPath(id) {
    var c = catById[id]; if (!c) return "";
    return (c.parent && catById[c.parent] ? catById[c.parent].name.ru + " › " : "") + c.name.ru;
  }
  function inTop(p, top) { var c = catById[p.cat]; return !top || p.cat === top || (c && c.parent === top); }

  function fillCatSelect(sel, allLabel) {
    sel.innerHTML = "";
    var o = el("option", null, allLabel); o.value = ""; sel.appendChild(o);
    C.categories.filter(function (c) { return !c.parent; }).forEach(function (c) {
      var x = el("option", null, (c.icon ? c.icon + " " : "") + c.name.ru); x.value = c.id; sel.appendChild(x);
    });
  }

  function priceInput(label, value, onChange, cls) {
    var f = el("label", "fld" + (cls ? " " + cls : ""), label);
    var i = el("input"); i.type = "text"; i.inputMode = "decimal"; i.value = euro(value);
    i.oninput = function () { var v = cents(i.value); i.classList.toggle("bad", v == null || v < 1); onChange(v); };
    f.appendChild(i); return f;
  }

  function renderPhoto(box, p) {
    box.innerHTML = "";
    var e = E[p.id];
    var img = el("div", "photo__img");
    if (e.photo) { var im = el("img"); im.src = photos[e.photo] || e.photo; im.alt = ""; img.appendChild(im); }
    else img.textContent = p.emoji || "🛒";
    box.appendChild(img);
    var btns = el("div", "photo__btns");
    var up = el("label", null, e.photo ? "Заменить" : "📷 Фото");
    var inp = el("input"); inp.type = "file"; inp.accept = "image/*";
    inp.onchange = function () {
      var file = inp.files[0]; if (!file) return;
      squarePhoto(file).then(function (data) {
        var path = "img/products/" + p.id.toLowerCase().replace(/[^a-z0-9_-]/g, "") + "-" + Date.now().toString(36) + ".jpg";
        if (e.photo && photos[e.photo]) delete photos[e.photo];
        photos[path] = data; e.photo = path;
        renderPhoto(box, p); mark(p); refreshBar();
      }).catch(function () { toast("Не получилось открыть это фото. Попробуйте JPG или PNG.", true); });
    };
    up.appendChild(inp); btns.appendChild(up);
    if (e.photo) {
      var rm = el("button", null, "Убрать"); rm.type = "button";
      rm.onclick = function () { if (photos[e.photo]) delete photos[e.photo]; e.photo = ""; renderPhoto(box, p); mark(p); refreshBar(); };
      btns.appendChild(rm);
    }
    box.appendChild(btns);
  }

  // Обрезаем по центру до квадрата 800×800 и сжимаем в JPEG.
  function squarePhoto(file) {
    return new Promise(function (ok, fail) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var s = Math.min(im.naturalWidth, im.naturalHeight), out = Math.min(800, s);
        var cv = document.createElement("canvas"); cv.width = cv.height = out;
        var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, out, out);
        g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, out, out);
        URL.revokeObjectURL(url); ok(cv.toDataURL("image/jpeg", 0.85));
      };
      im.onerror = function () { URL.revokeObjectURL(url); fail(); };
      im.src = url;
    });
  }

  function mark(p) { var n = document.querySelector('[data-id="' + p.id + '"]'); if (n) n.classList.toggle("changed", productChanged(p)); }

  function renderSale(box, p) {
    box.innerHTML = "";
    var e = E[p.id];
    box.hidden = !e.saleOn;
    if (!e.saleOn) return;
    var pct = el("span", "pct");
    function upd() { pct.textContent = e.sale && e.regular && e.sale < e.regular ? "−" + Math.round(100 - e.sale * 100 / e.regular) + "%" : ""; }
    var f = priceInput("Цена по акции, €", e.sale, function (v) {
      e.sale = v; inp.classList.toggle("bad", v == null || (e.regular != null && v >= e.regular)); upd(); mark(p); refreshBar();
    });
    var inp = f.querySelector("input");
    if (e.sale == null) inp.classList.add("bad");
    box.appendChild(f);
    var d = el("label", "fld fld--date", "До (включительно)");
    var di = el("input"); di.type = "date"; di.value = e.until; di.min = today();
    di.onchange = function () { e.until = di.value; mark(p); refreshBar(); };
    d.appendChild(di); box.appendChild(d);
    upd(); box.appendChild(pct);
  }

  function productRow(p) {
    var e = E[p.id];
    var row = el("div", "prod"); row.dataset.id = p.id;
    var ph = el("div", "photo"); renderPhoto(ph, p); row.appendChild(ph);
    var body = el("div");
    body.appendChild(el("div", "prod__name", p.name.ru || p.name.es));
    body.appendChild(el("div", "prod__meta", [p.brand, p.pack, catPath(p.cat)].filter(Boolean).join(" · ")));
    var fields = el("div", "prod__fields");
    var sale = el("div", "sale");
    fields.appendChild(priceInput(p.unit === "kg" ? "Цена за кг, €" : "Цена, €", e.regular, function (v) {
      e.regular = v; renderSale(sale, p); mark(p); refreshBar();
    }));
    var sc = el("label", "chk"); var sb = el("input"); sb.type = "checkbox"; sb.checked = e.saleOn;
    sb.onchange = function () {
      e.saleOn = sb.checked;
      if (e.saleOn && e.sale == null && e.regular) e.sale = Math.round(e.regular * 0.9);
      renderSale(sale, p); mark(p); refreshBar();
    };
    sc.appendChild(sb); sc.appendChild(document.createTextNode("Акция")); fields.appendChild(sc);
    var nc = el("label", "chk"); var nb = el("input"); nb.type = "checkbox"; nb.checked = e.isNew;
    nb.onchange = function () { e.isNew = nb.checked; mark(p); refreshBar(); };
    nc.appendChild(nb); nc.appendChild(document.createTextNode("Новинка")); fields.appendChild(nc);
    body.appendChild(fields);
    renderSale(sale, p); body.appendChild(sale);
    row.appendChild(body);
    if (productChanged(p)) row.classList.add("changed");
    return row;
  }

  function renderProducts() {
    var q = $("q").value.trim().toLowerCase().replace(/ё/g, "е"), top = $("cat").value;
    var onlySale = $("only-sale").checked, noPhoto = $("no-photo").checked;
    var box = $("products"); box.innerHTML = "";
    var list = C.products.filter(function (p) {
      if (!inTop(p, top)) return false;
      if (onlySale && !E[p.id].saleOn) return false;
      if (noPhoto && E[p.id].photo) return false;
      if (!q) return true;
      var hay = [p.brand, p.name.ru, p.name.es, p.name.uk, p.name.en].join(" ").toLowerCase().replace(/ё/g, "е");
      return hay.indexOf(q) >= 0;
    });
    if (!list.length) box.appendChild(el("p", "empty", "Ничего не найдено."));
    list.forEach(function (p) { box.appendChild(productRow(p)); });
  }

  // ---------- акции ----------

  function renderPromo() {
    var box = $("promo-fields"); box.innerHTML = "";
    LANGS.forEach(function (l) {
      var f = el("label", "fld", l[1]);
      var t = el("textarea"); t.rows = 2; t.maxLength = 300; t.value = P.text[l[0]] || "";
      t.oninput = function () { P.text[l[0]] = t.value; refreshBar(); };
      f.appendChild(t); box.appendChild(f);
    });
    var u = $("promo-until"); u.value = P.until; u.min = today();
    u.onchange = function () { P.until = u.value; refreshBar(); };
    renderSaleList();
  }

  function renderSaleList() {
    var box = $("sale-list"); box.innerHTML = "";
    var list = C.products.filter(function (p) { return E[p.id].saleOn; });
    if (!list.length) { box.appendChild(el("p", "empty", "Сейчас акций нет.")); return; }
    list.forEach(function (p) {
      var e = E[p.id], line = el("div", "sline");
      line.appendChild(el("span", null, p.name.ru));
      line.appendChild(el("span", null, euro(e.sale) + " € вместо " + euro(e.regular) + " €" + (e.until ? ", до " + shortDate(e.until) : ", без срока")));
      var b = el("button", "btn btn--ghost btn--small", "Снять"); b.type = "button";
      b.onclick = function () { e.saleOn = false; renderSaleList(); refreshBar(); };
      line.appendChild(b); box.appendChild(line);
    });
  }

  function bulk(apply) {
    var top = $("bulk-cat").value;
    if (!top) { toast("Выберите раздел.", true); return; }
    var pct = Number($("bulk-pct").value), until = $("bulk-until").value, n = 0;
    if (apply && !(pct >= 1 && pct <= 90)) { toast("Скидка — от 1 до 90%.", true); return; }
    C.products.forEach(function (p) {
      if (!inTop(p, top)) return;
      var e = E[p.id];
      if (apply) { if (!e.regular) return; e.saleOn = true; e.sale = Math.round(e.regular * (100 - pct) / 100); e.until = until; }
      else e.saleOn = false;
      n++;
    });
    renderSaleList(); refreshBar();
    toast((apply ? "Скидка поставлена: " : "Акции сняты: ") + n + " товаров. Не забудьте опубликовать.");
  }

  // ---------- доставка ----------

  function renderDelivery() {
    var m = $("min-order"); m.value = euro(D.minOrder);
    m.oninput = function () { D.minOrder = cents(m.value); m.classList.toggle("bad", D.minOrder == null); refreshBar(); };
    var box = $("zones"); box.innerHTML = "";
    C.delivery.zones.forEach(function (z) {
      var d = D.zones[z.id], row = el("div", "zone");
      row.appendChild(el("div", "zone__name", z.name.ru));
      row.appendChild(el("div", "zone__codes", "Индексы, начинающиеся на: " + z.postalPrefixes.join(", ")));
      [["fee", "Стоимость доставки, €"], ["freeFrom", "Бесплатно от суммы, €"]].forEach(function (k) {
        var f = el("label", "fld fld--short", k[1]);
        var i = el("input"); i.type = "text"; i.inputMode = "decimal"; i.value = euro(d[k[0]]);
        i.oninput = function () { d[k[0]] = cents(i.value); i.classList.toggle("bad", d[k[0]] == null); refreshBar(); };
        f.appendChild(i); row.appendChild(f);
      });
      box.appendChild(row);
    });
    box.appendChild(el("p", "hint", "Список зон и почтовых индексов меняет разработчик: напишите ему, если нужно добавить район."));
  }

  // ---------- публикация ----------

  function publish() {
    var ch = { products: {}, photos: [] };
    C.products.forEach(function (p) {
      if (!productChanged(p)) return;
      ch.products[p.id] = result(p.id);
      var ph = E[p.id].photo;
      if (ph && photos[ph]) ch.photos.push({ path: ph, data: photos[ph].split(",")[1] });
    });
    if (deliveryChanged()) ch.delivery = D;
    if (promoChanged()) ch.promo = { text: P.text, until: P.until };
    var btn = $("publish"); btn.disabled = true; btn.textContent = "Публикую…";
    api("POST", ch).then(function (j) {
      load(j.catalog); renderAll();
      toast("Готово! На сайте изменения появятся примерно через 1–2 минуты.");
    }).catch(function (e) { toast(explain(e), true); }).then(function () {
      btn.textContent = "Опубликовать"; refreshBar();
    });
  }

  function renderAll() {
    fillCatSelect($("cat"), "Все разделы");
    fillCatSelect($("bulk-cat"), "— раздел —");
    renderProducts(); renderPromo(); renderDelivery(); refreshBar();
  }

  function showTab(name) {
    document.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tab === name)); });
    ["products", "promo", "delivery"].forEach(function (t) { $("tab-" + t).hidden = t !== name; });
    if (name === "products") renderProducts();
    if (name === "promo") renderSaleList();
    window.scrollTo(0, 0);
  }

  function start(catalog) {
    load(catalog);
    $("login").hidden = true; $("tabs").hidden = false;
    renderAll(); showTab("products");
  }

  $("login").onsubmit = function (ev) {
    ev.preventDefault();
    pass = this.pass.value;
    var err = $("login-err"); err.hidden = true;
    api("GET").then(function (j) {
      try { sessionStorage.setItem("adminPass", pass); } catch (e) {}
      start(j.catalog);
    }).catch(function (e) { err.textContent = explain(e); err.hidden = false; });
  };
  document.querySelectorAll("[data-tab]").forEach(function (b) { b.onclick = function () { showTab(b.dataset.tab); }; });
  $("q").oninput = renderProducts; $("cat").onchange = renderProducts;
  $("only-sale").onchange = renderProducts; $("no-photo").onchange = renderProducts;
  $("bulk-apply").onclick = function () { bulk(true); };
  $("bulk-clear").onclick = function () { bulk(false); };
  $("publish").onclick = publish;
  $("discard").onclick = function () { if (confirm("Отменить все неопубликованные изменения?")) { load(C); renderAll(); } };
  window.addEventListener("beforeunload", function (ev) { if (C && !$("bar").hidden) { ev.preventDefault(); ev.returnValue = ""; } });

  // Пароль помним до закрытия вкладки.
  try { pass = sessionStorage.getItem("adminPass") || ""; } catch (e) {}
  if (pass) api("GET").then(function (j) { start(j.catalog); }).catch(function () { pass = ""; });
})();
