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
  var G = null;        // юр. данные владельца
  var H = null;        // картинки карточек на главной: id раздела → путь
  var CARDS = ((window.STORE && window.STORE.assortment) || []).filter(function (a) { return a.shopCat; });
  var LEGAL = [
    ["holder", "Владелец *", "Имя и фамилии (если autónoma) или razón social компании"],
    ["nif", "NIF / CIF *", "Например 12345678Z или B12345678"],
    ["domicile", "Domicilio fiscal *", "Юридический адрес, может отличаться от адреса магазина"],
    ["email", "E-mail для клиентов *", "Для заказов и запросов по персональным данным"],
    ["phone", "Телефон", "Если пусто — телефон магазина"],
    ["registry", "Registro Mercantil", "Только для компании (tomo, folio, hoja). Если autónoma — поставьте «-»"],
  ];
  var catById = {};
  var added = [];      // новые товары (заготовки), ещё не опубликованные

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

  function api(method, body, url) {
    return fetch(url || API, {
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
    C = catalog; E = {}; photos = {}; catById = {}; added = [];
    C.categories.forEach(function (c) { catById[c.id] = c; });
    C.products.forEach(function (p) {
      E[p.id] = {
        regular: p.oldPrice || p.price, saleOn: !!p.oldPrice, sale: p.oldPrice ? p.price : null,
        until: p.oldPrice && p.saleUntil || "", isNew: !!p.new, photo: p.photo || "",
        info: infoOf(p), removed: false, open: false,
      };
    });
    D = { minOrder: C.delivery.minOrder, zones: C.delivery.zones.map(zoneOf) };
    H = clone(C.homePhotos || {});
    G = {}; LEGAL.forEach(function (f) { G[f[0]] = (C.legal && C.legal[f[0]]) || ""; });
    P = { text: clone((C.promo && C.promo.text) || {}), until: (C.promo && C.promo.until) || "" };
  }

  function infoOf(p) {
    return { name: { ru: p.name.ru || "", es: p.name.es || "", en: p.name.en || "", uk: p.name.uk || "" },
      brand: p.brand || "", pack: p.pack || "", cat: p.cat, unit: p.unit === "kg" ? "kg" : "pcs", emoji: p.emoji || "" };
  }
  function zoneOf(z) {
    return { id: z.id, name: { ru: z.name.ru || "", es: z.name.es || "", en: z.name.en || "", uk: z.name.uk || "" },
      codes: z.postalPrefixes.join(", "), fee: z.fee, freeFrom: z.freeFrom };
  }
  function codesOf(z) { return z.codes.split(/[\s,;]+/).filter(Boolean); }
  function allProducts() { return added.concat(C.products); }
  function isAdded(p) { return added.indexOf(p) >= 0; }
  function infoChanged(p) { return isAdded(p) || JSON.stringify(E[p.id].info) !== JSON.stringify(infoOf(p)); }

  function newProduct(scanned) {
    var id = "n" + Date.now().toString(36);
    var p = { id: id };
    added.unshift(p);
    E[id] = { regular: null, saleOn: false, sale: null, until: "", isNew: true, photo: "", removed: false, open: true,
      info: { name: { ru: "", es: "", en: "", uk: "" }, brand: "", pack: "", cat: "", unit: "pcs", emoji: "" } };
    $("q").value = ""; $("cat").value = ""; $("only-sale").checked = false; $("no-photo").checked = false;
    renderProducts(); refreshBar(); window.scrollTo(0, 0);
    var first = document.querySelector('[data-id="' + id + '"] .info input'); if (first && !scanned) first.focus();
    return p;
  }

  // ---------- сканирование ----------

  // Снимок камерой → новая карточка: фото на белом фоне и поля, прочитанные с упаковки.
  // Цены на упаковке нет, её вводит хозяйка.
  function scanProduct() {
    window.Scan.preload().catch(function () {}); // пока наводят камеру, нейросеть успевает загрузиться
    window.Scan.camera().then(function (shot) {
      if (!shot) return;
      var p = newProduct(true), e = E[p.id];
      setPhoto(p, shot);
      e.status = { text: "Читаю упаковку…" };
      whiten(p);
      refreshRow(p);
      shrink(shot).then(function (data) {
        return api("POST", { image: data.split(",")[1] }, "/api/admin/recognize");
      }).then(function (j) {
        if (E[p.id] !== e) return; // карточку удалили, пока ждали ответ
        if (!j.product) { e.status = { text: "Не удалось понять, что это за товар. Заполните название сами или переснимите.", bad: true }; return; }
        fillInfo(e.info, j.product);
        var same = twin(p);
        e.status = same
          ? { text: "Похоже, такой товар уже есть: «" + E[same.id].info.name.ru + "». Проверьте, чтобы не добавить его дважды.", bad: true }
          : { text: "Заполнено по фото. Проверьте название, фасовку и раздел и укажите цену." };
      }).catch(function (err) {
        if (E[p.id] !== e) return;
        e.status = { bad: true, text: err.status === 501
          ? "Чтение упаковки ещё не включено на сервере (привязка AI в Cloudflare). Заполните название сами."
          : err.status === 401 ? explain(err)
          : "Не удалось прочитать упаковку. Заполните название сами или попробуйте ещё раз позже." };
      }).then(function () { if (E[p.id] === e) { refreshRow(p); refreshBar(); } });
    }).catch(function () { toast("Не получилось открыть это фото. Попробуйте JPG или PNG.", true); });
  }

  // Заполняем только пустые поля: то, что хозяйка успела ввести, не трогаем.
  function fillInfo(i, a) {
    LANGS.forEach(function (l) { if (!i.name[l[0]].trim()) i.name[l[0]] = a.name[l[0]] || ""; });
    if (!i.brand.trim()) i.brand = a.brand;
    if (!i.pack.trim()) i.pack = a.pack;
    if (!i.cat) { i.cat = a.cat; i.unit = a.unit; }
  }

  function twin(p) {
    function key(i) { return [i.name.ru, i.brand, i.pack].join("|").toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-яіїєґ0-9|]/g, ""); }
    var k = key(E[p.id].info);
    return allProducts().filter(function (x) { return x !== p && !E[x.id].removed && key(E[x.id].info) === k; })[0];
  }

  // Для чтения упаковки хватает 1000 точек, а отправляется быстрее.
  function shrink(src) {
    return new Promise(function (ok, fail) {
      var im = new Image();
      im.onload = function () {
        var W = im.naturalWidth, Hh = im.naturalHeight, z = Math.min(1, 1000 / Math.max(W, Hh));
        var cv = document.createElement("canvas"); cv.width = Math.round(W * z); cv.height = Math.round(Hh * z);
        cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL("image/jpeg", 0.85));
      };
      im.onerror = fail; im.src = src;
    });
  }

  function setPhoto(p, data) {
    var e = E[p.id];
    if (e.photo && photos[e.photo]) delete photos[e.photo];
    var path = "img/products/" + p.id.toLowerCase().replace(/[^a-z0-9_-]/g, "") + "-" + Date.now().toString(36) + ".jpg";
    photos[path] = data; e.photo = path;
  }

  // Убирает фон с текущего фото товара. Исходный снимок остаётся: к нему можно вернуться.
  function whiten(p) {
    var e = E[p.id], src = photos[e.photo] || e.photo, path = e.photo;
    e.busy = true;
    window.Scan.cutout(src).then(function (r) {
      if (E[p.id] !== e || e.photo !== path) return;
      e.original = src; e.white = true; setPhoto(p, r.data);
      if (!r.ok) toast("Фон убран неуверенно, проверьте фото. Лучше переснять: товар целиком в рамке, на ровном фоне.", true);
    }).catch(function () {
      if (E[p.id] === e) toast("Не удалось убрать фон, осталось обычное фото. Лучше переснять: товар целиком в рамке, на ровном фоне.", true);
    }).then(function () { e.busy = false; if (E[p.id] === e) { refreshPhoto(p); refreshBar(); } });
  }

  function refreshPhoto(p) { var b = document.querySelector('[data-id="' + p.id + '"] .photo'); if (b) { renderPhoto(b, p); mark(p); } }
  // Меняем только описание и статус, чтобы не сбить ввод цены.
  function refreshRow(p) {
    var row = document.querySelector('[data-id="' + p.id + '"]'); if (!row) return;
    renderStatus(row.querySelector(".prod__status"), p);
    infoForm(row.querySelector(".info"), p, row); refreshPhoto(p);
    var price = row.querySelector(".prod__fields .fld"); price.firstChild.textContent = priceLabel(p);
  }
  function renderStatus(box, p) {
    var s = E[p.id].status; box.hidden = !s; if (!s) return;
    box.textContent = s.text; box.classList.toggle("bad", !!s.bad);
  }
  function priceLabel(p) { return E[p.id].info.unit === "kg" ? "Цена за кг, €" : "Цена, €"; }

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
    if (isAdded(p) || E[p.id].removed || infoChanged(p)) return true;
    var r = result(p.id);
    return r.price !== p.price || r.oldPrice !== (p.oldPrice || null) || r.saleUntil !== ((p.oldPrice && p.saleUntil) || null) ||
      r.new !== !!p.new || r.photo !== (p.photo || null);
  }
  function deliveryChanged() { return D.minOrder !== C.delivery.minOrder || zonesChanged(); }
  function zoneKey(z) { return [z.id, z.name, codesOf(z), z.fee, z.freeFrom]; }
  function zonesChanged() { return JSON.stringify(D.zones.map(zoneKey)) !== JSON.stringify(C.delivery.zones.map(zoneOf).map(zoneKey)); }
  function codesBad(z) { var c = codesOf(z); return !c.length || c.some(function (x) { return !/^\d{2,5}$/.test(x); }); }
  function zoneBad(z) { return !z.name.ru.trim() || !z.name.es.trim() || z.fee == null || z.freeFrom == null || codesBad(z); }
  function infoBad(e) { return !e.info.name.ru.trim() || !e.info.name.es.trim() || !e.info.cat; }
  function promoChanged() {
    var old = (C.promo && C.promo.text) || {};
    return LANGS.some(function (l) { return (P.text[l[0]] || "").trim() !== (old[l[0]] || ""); }) ||
      P.until !== ((C.promo && C.promo.until) || "");
  }
  function homeChanged() { return JSON.stringify(H) !== JSON.stringify(C.homePhotos || {}); }
  function legalChanged() { return LEGAL.some(function (f) { return G[f[0]].trim() !== ((C.legal && C.legal[f[0]]) || ""); }); }
  function emailBad() { return !!G.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(G.email.trim()); }
  function errors() {
    var n = 0;
    allProducts().forEach(function (p) {
      var e = E[p.id];
      if (e.removed) return;
      if (infoBad(e)) n++;
      else if (e.regular == null || e.regular < 1) n++;
      else if (e.saleOn && (e.sale == null || e.sale >= e.regular)) n++;
    });
    if (D.minOrder == null) n++;
    if (emailBad()) n++;
    D.zones.forEach(function (z) { if (zoneBad(z)) n++; });
    return n;
  }

  function refreshBar() {
    var parts = [];
    var nAdd = added.filter(function (p) { return !E[p.id].removed; }).length;
    var nDel = C.products.filter(function (p) { return E[p.id].removed; }).length;
    var nCh = C.products.filter(function (p) { return !E[p.id].removed && productChanged(p); }).length;
    if (nAdd) parts.push("новых товаров: " + nAdd);
    if (nDel) parts.push("удалить: " + nDel);
    if (nCh) parts.push("товаров изменено: " + nCh);
    if (deliveryChanged()) parts.push("доставка");
    if (promoChanged()) parts.push("объявление");
    if (legalChanged()) parts.push("юр. данные");
    if (homeChanged()) parts.push("картинки на главной");
    var bad = errors();
    $("bar").hidden = !parts.length;
    $("bar-text").textContent = bad ? "Заполните или исправьте поля, выделенные красным (" + bad + ")" : "Не опубликовано: " + parts.join(", ");
    var busy = allProducts().some(function (p) { return E[p.id].busy && !E[p.id].removed; });
    if (busy && !bad) $("bar-text").textContent = "Обрабатываю фото…";
    $("publish").disabled = !!bad || busy;
  }

  // ---------- товары ----------

  function topCat(id) { var c = catById[id]; while (c && c.parent && catById[c.parent]) c = catById[c.parent]; return c; }
  function catPath(id) {
    var c = catById[id]; if (!c) return "";
    return (c.parent && catById[c.parent] ? catById[c.parent].name.ru + " › " : "") + c.name.ru;
  }
  function inTop(p, top) { var cat = E[p.id] ? E[p.id].info.cat : p.cat, c = catById[cat]; return !top || cat === top || (c && c.parent === top); }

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
    else img.textContent = e.info.emoji || (topCat(e.info.cat) && topCat(e.info.cat).icon) || "🛒";
    box.appendChild(img);
    var btns = el("div", "photo__btns");
    var up = el("label", null, e.photo ? "Заменить" : "📷 Фото");
    var inp = el("input"); inp.type = "file"; inp.accept = "image/*";
    inp.onchange = function () {
      var file = inp.files[0]; if (!file) return;
      squarePhoto(file).then(function (data) {
        setPhoto(p, data); e.white = false; e.original = null;
        renderPhoto(box, p); mark(p); refreshBar();
      }).catch(function () { toast("Не получилось открыть это фото. Попробуйте JPG или PNG.", true); });
    };
    up.appendChild(inp); btns.appendChild(up);
    if (e.photo) {
      var wb = el("button", null, e.busy ? "Убираю фон…" : e.white ? "Вернуть фон" : "Белый фон"); wb.type = "button"; wb.disabled = !!e.busy;
      wb.onclick = function () {
        if (e.white) { setPhoto(p, e.original); e.white = false; } else whiten(p);
        renderPhoto(box, p); mark(p); refreshBar();
      };
      btns.appendChild(wb);
      var rm = el("button", null, "Убрать"); rm.type = "button";
      rm.onclick = function () { if (photos[e.photo]) delete photos[e.photo]; e.photo = ""; renderPhoto(box, p); mark(p); refreshBar(); };
      btns.appendChild(rm);
    }
    box.appendChild(btns);
  }

  // Обрезаем по центру до квадрата 800×800 (или 4:3 — 1000×750) и сжимаем в JPEG.
  function squarePhoto(file, wide) {
    return new Promise(function (ok, fail) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var r = wide ? 4 / 3 : 1, W = im.naturalWidth, Hh = im.naturalHeight;
        var sw = Math.min(W, Hh * r), sh = sw / r;
        var ow = Math.round(Math.min(wide ? 1000 : 800, sw)), oh = Math.round(ow / r);
        var cv = document.createElement("canvas"); cv.width = ow; cv.height = oh;
        var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, ow, oh);
        g.drawImage(im, (W - sw) / 2, (Hh - sh) / 2, sw, sh, 0, 0, ow, oh);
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

  function infoForm(box, p, row) {
    var e = E[p.id], i = e.info;
    box.innerHTML = "";
    function head() {
      row.querySelector(".prod__name").textContent = i.name.ru || i.name.es || "Новый товар";
      row.querySelector(".prod__meta").textContent = [i.brand, i.pack, catPath(i.cat)].filter(Boolean).join(" · ");
    }
    function text(label, get, set, req, cls) {
      var f = el("label", "fld" + (cls ? " " + cls : ""), label);
      var x = el("input"); x.type = "text"; x.value = get();
      var chk = function () { if (req) x.classList.toggle("bad", !x.value.trim()); };
      x.oninput = function () { set(x.value); chk(); head(); mark(p); refreshBar(); };
      chk(); f.appendChild(x); box.appendChild(f); return x;
    }
    [["ru", "Название по-русски *"], ["es", "Название по-испански *"], ["en", "По-английски (пусто — как по-испански)"], ["uk", "По-украински (пусто — как по-русски)"]].forEach(function (l) {
      text(l[1], function () { return i.name[l[0]]; }, function (v) { i.name[l[0]] = v; }, l[0] === "ru" || l[0] === "es", "fld--half");
    });
    text("Бренд", function () { return i.brand; }, function (v) { i.brand = v; });
    text("Фасовка (500 g, 1 l…)", function () { return i.pack; }, function (v) { i.pack = v; });
    var cf = el("label", "fld", "Раздел *"), cs = el("select");
    var o0 = el("option", null, "— выберите —"); o0.value = ""; cs.appendChild(o0);
    C.categories.filter(function (c) { return !c.parent; }).forEach(function (t) {
      var subs = C.categories.filter(function (c) { return c.parent === t.id; });
      var g = el("optgroup"); g.label = (t.icon ? t.icon + " " : "") + t.name.ru;
      var ot = el("option", null, t.name.ru + (subs.length ? " (без подраздела)" : "")); ot.value = t.id; g.appendChild(ot);
      subs.forEach(function (c) { var x = el("option", null, c.name.ru); x.value = c.id; g.appendChild(x); });
      cs.appendChild(g);
    });
    cs.value = i.cat; cs.classList.toggle("bad", !i.cat);
    cs.onchange = function () { i.cat = cs.value; mark(p); refreshBar(); renderPhoto(row.querySelector(".photo"), p); infoForm(box, p, row); };
    cf.appendChild(cs); box.appendChild(cf);
    var uf = el("label", "fld", "Как продаётся"), us = el("select");
    [["pcs", "поштучно"], ["kg", "на вес (цена за кг)"]].forEach(function (u) { var x = el("option", null, u[1]); x.value = u[0]; us.appendChild(x); });
    us.value = i.unit;
    us.onchange = function () { i.unit = us.value; row.querySelector(".prod__fields .fld").firstChild.textContent = priceLabel(p); mark(p); refreshBar(); };
    uf.appendChild(us); box.appendChild(uf);
    text("Значок, пока нет фото", function () { return i.emoji; }, function (v) { i.emoji = v; renderPhoto(row.querySelector(".photo"), p); }, false, "fld--tiny");
    if (topCat(i.cat) && topCat(i.cat).id === "alcohol") box.appendChild(el("p", "hint info__note", "Алкоголь: на сайте будет отметка 18+, при заказе покупатель подтвердит возраст."));
    head();
  }

  function productRow(p) {
    var e = E[p.id];
    var row = el("div", "prod"); row.dataset.id = p.id;
    if (e.removed) {
      row.classList.add("removed", "changed");
      var rb = el("div", "prod__top");
      rb.appendChild(el("div", "prod__name", "🗑️ " + (e.info.name.ru || "Товар") + " — будет удалён после публикации"));
      var back = el("button", "btn btn--ghost btn--small", "Вернуть"); back.type = "button";
      back.onclick = function () { e.removed = false; row.replaceWith(productRow(p)); refreshBar(); };
      rb.appendChild(back); row.appendChild(rb);
      return row;
    }
    var ph = el("div", "photo"); renderPhoto(ph, p); row.appendChild(ph);
    var body = el("div");
    var top = el("div", "prod__top");
    var tt = el("div");
    tt.appendChild(el("div", "prod__name"));
    tt.appendChild(el("div", "prod__meta"));
    top.appendChild(tt);
    var acts = el("div", "prod__acts");
    var edit = el("button", "btn btn--ghost btn--small", e.open ? "Свернуть" : "✏️ Название и раздел"); edit.type = "button";
    var del = el("button", "btn btn--ghost btn--small btn--danger", "Удалить"); del.type = "button";
    acts.appendChild(edit); acts.appendChild(del); top.appendChild(acts);
    body.appendChild(top);
    var st = el("p", "prod__status"); renderStatus(st, p); body.appendChild(st);
    var info = el("div", "info"); info.hidden = !e.open;
    edit.onclick = function () {
      e.open = !e.open; info.hidden = !e.open; edit.textContent = e.open ? "Свернуть" : "✏️ Название и раздел";
    };
    del.onclick = function () {
      if (isAdded(p)) { added.splice(added.indexOf(p), 1); delete E[p.id]; row.remove(); refreshBar(); return; }
      if (!confirm("Удалить «" + (e.info.name.ru || "товар") + "» из магазина? Он исчезнет с сайта после публикации.")) return;
      e.removed = true; row.replaceWith(productRow(p)); refreshBar();
    };
    var fields = el("div", "prod__fields");
    var sale = el("div", "sale");
    var pf = priceInput(priceLabel(p), e.regular, function (v) {
      e.regular = v; renderSale(sale, p); mark(p); refreshBar();
    });
    if (e.regular == null) pf.querySelector("input").classList.add("bad");
    fields.appendChild(pf);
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
    body.appendChild(info);
    row.appendChild(body);
    infoForm(info, p, row);
    if (productChanged(p)) row.classList.add("changed");
    return row;
  }

  function renderProducts() {
    var q = $("q").value.trim().toLowerCase().replace(/ё/g, "е"), top = $("cat").value;
    var onlySale = $("only-sale").checked, noPhoto = $("no-photo").checked;
    var box = $("products"); box.innerHTML = "";
    var list = allProducts().filter(function (p) {
      if (isAdded(p)) return true;
      if (!inTop(p, top)) return false;
      if (onlySale && !E[p.id].saleOn) return false;
      if (noPhoto && E[p.id].photo) return false;
      if (!q) return true;
      var i = E[p.id].info;
      var hay = [i.brand, i.name.ru, i.name.es, i.name.uk, i.name.en].join(" ").toLowerCase().replace(/ё/g, "е");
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
    var list = allProducts().filter(function (p) { return E[p.id].saleOn && !E[p.id].removed; });
    if (!list.length) { box.appendChild(el("p", "empty", "Сейчас акций нет.")); return; }
    list.forEach(function (p) {
      var e = E[p.id], line = el("div", "sline");
      line.appendChild(el("span", null, e.info.name.ru || "Новый товар"));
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
    allProducts().forEach(function (p) {
      if (!inTop(p, top) || E[p.id].removed) return;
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
    D.zones.forEach(function (z, n) {
      var row = el("div", "zone");
      var head = el("div", "zone__head");
      head.appendChild(el("strong", null, "Зона " + (n + 1)));
      if (D.zones.length > 1) {
        var rm = el("button", "btn btn--ghost btn--small btn--danger", "Удалить зону"); rm.type = "button";
        rm.onclick = function () {
          if (!confirm("Удалить зону «" + (z.name.ru || "без названия") + "»?")) return;
          D.zones.splice(n, 1); renderDelivery(); refreshBar();
        };
        head.appendChild(rm);
      }
      row.appendChild(head);
      function fld(label, cls, get, set, bad) {
        var f = el("label", "fld " + cls, label), i = el("input"); i.type = "text"; i.value = get();
        if (cls === "fld--short") i.inputMode = "decimal";
        var chk = function () { i.classList.toggle("bad", bad()); };
        i.oninput = function () { set(i.value); chk(); refreshBar(); };
        chk(); f.appendChild(i); row.appendChild(f);
      }
      [["ru", "Название по-русски *"], ["es", "Название по-испански *"], ["en", "По-английски"], ["uk", "По-украински"]].forEach(function (l) {
        fld(l[1], "fld--half", function () { return z.name[l[0]]; }, function (v) { z.name[l[0]] = v; },
          function () { return (l[0] === "ru" || l[0] === "es") && !z.name[l[0]].trim(); });
      });
      fld("Почтовые индексы через запятую *", "fld--wide", function () { return z.codes; }, function (v) { z.codes = v; }, function () { return codesBad(z); });
      row.appendChild(el("p", "hint zone__hint", "Можно писать целый индекс (03550) или его начало: «0300» подходит для 03000–03009. Если индекс подходит к двум зонам, берётся та, где он записан точнее."));
      fld("Стоимость доставки, €", "fld--short", function () { return euro(z.fee); }, function (v) { z.fee = cents(v); }, function () { return z.fee == null; });
      fld("Бесплатно от суммы, €", "fld--short", function () { return euro(z.freeFrom); }, function (v) { z.freeFrom = cents(v); }, function () { return z.freeFrom == null; });
      box.appendChild(row);
    });
    var add = el("button", "btn btn--ghost", "＋ Добавить зону"); add.type = "button";
    add.onclick = function () {
      D.zones.push({ id: "z" + Date.now().toString(36), name: { ru: "", es: "", en: "", uk: "" }, codes: "", fee: 590, freeFrom: 7000 });
      renderDelivery(); refreshBar();
      var all = document.querySelectorAll(".zone"); all[all.length - 1].scrollIntoView({ block: "center" });
    };
    box.appendChild(add);
  }

  // ---------- главная ----------

  function renderHome() {
    var box = $("home-cards"); box.innerHTML = "";
    if (!CARDS.length) { box.appendChild(el("p", "empty", "Карточки не найдены.")); return; }
    CARDS.forEach(function (a) {
      var k = a.shopCat, card = el("div", "hcard");
      card.classList.toggle("changed", (H[k] || null) !== ((C.homePhotos || {})[k] || null));
      var img = el("div", "hcard__img");
      if (H[k]) { var im = el("img"); im.src = photos[H[k]] || H[k]; im.alt = ""; img.appendChild(im); } else img.textContent = a.icon || "🛒";
      card.appendChild(img);
      var body = el("div", "hcard__body");
      body.appendChild(el("strong", null, (a.title && (a.title.ru || a.title.es)) || k));
      var btns = el("div", "hcard__btns");
      var up = el("label", null, H[k] ? "Заменить" : "📷 Картинка"), inp = el("input");
      inp.type = "file"; inp.accept = "image/*";
      inp.onchange = function () {
        var file = inp.files[0]; if (!file) return;
        squarePhoto(file, true).then(function (data) {
          if (H[k] && photos[H[k]]) delete photos[H[k]];
          var path = "img/home/" + k + "-" + Date.now().toString(36) + ".jpg";
          photos[path] = data; H[k] = path; renderHome(); refreshBar();
        }).catch(function () { toast("Не получилось открыть это фото. Попробуйте JPG или PNG.", true); });
      };
      up.appendChild(inp); btns.appendChild(up);
      if (H[k]) {
        var rm = el("button", null, "Убрать"); rm.type = "button";
        rm.onclick = function () { if (photos[H[k]]) delete photos[H[k]]; delete H[k]; renderHome(); refreshBar(); };
        btns.appendChild(rm);
      }
      body.appendChild(btns); card.appendChild(body); box.appendChild(card);
    });
  }

  // ---------- юр. данные ----------

  function renderLegal() {
    var box = $("legal-fields"); box.innerHTML = "";
    LEGAL.forEach(function (f) {
      var l = el("label", "fld", f[1]), i = el("input");
      i.type = f[0] === "email" ? "email" : "text"; i.value = G[f[0]]; i.placeholder = f[2];
      var chk = function () { i.classList.toggle("bad", f[0] === "email" && emailBad()); };
      i.oninput = function () { G[f[0]] = i.value; chk(); refreshBar(); };
      chk(); l.appendChild(i); box.appendChild(l);
    });
    box.appendChild(el("p", "hint", "Поля со звёздочкой обязательны: пока они пустые, на юридических страницах видна пометка «черновик». Дата обновления текстов ставится сама при публикации."));
  }

  // ---------- публикация ----------

  function publish() {
    var ch = { products: {}, photos: [], add: [], remove: [] };
    allProducts().forEach(function (p) {
      var e = E[p.id];
      if (e.removed) { if (!isAdded(p)) ch.remove.push(p.id); return; }
      if (!productChanged(p)) return;
      if (isAdded(p)) ch.add.push(p.id);
      ch.products[p.id] = result(p.id);
      if (infoChanged(p)) ch.products[p.id].info = e.info;
      if (e.photo && photos[e.photo]) ch.photos.push({ path: e.photo, data: photos[e.photo].split(",")[1] });
    });
    if (deliveryChanged()) ch.delivery = {
      minOrder: D.minOrder,
      zones: zonesChanged() ? D.zones.map(function (z) { return { id: z.id, name: z.name, postalPrefixes: codesOf(z), fee: z.fee, freeFrom: z.freeFrom }; }) : undefined,
    };
    if (legalChanged()) ch.legal = G;
    if (homeChanged()) {
      ch.homePhotos = {};
      CARDS.forEach(function (a) {
        var k = a.shopCat, now = H[k] || null, was = (C.homePhotos || {})[k] || null;
        if (now === was) return;
        ch.homePhotos[k] = now;
        if (now && photos[now]) ch.photos.push({ path: now, data: photos[now].split(",")[1] });
      });
    }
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
    renderProducts(); renderPromo(); renderDelivery(); renderLegal(); renderHome(); refreshBar();
  }

  function showTab(name) {
    document.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tab === name)); });
    ["products", "promo", "delivery", "home", "legal"].forEach(function (t) { $("tab-" + t).hidden = t !== name; });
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
  $("add-product").onclick = function () { newProduct(); };
  $("scan-product").onclick = scanProduct;
  $("discard").onclick = function () { if (confirm("Отменить все неопубликованные изменения?")) { load(C); renderAll(); } };
  window.addEventListener("beforeunload", function (ev) { if (C && !$("bar").hidden) { ev.preventDefault(); ev.returnValue = ""; } });

  // Пароль помним до закрытия вкладки.
  try { pass = sessionStorage.getItem("adminPass") || ""; } catch (e) {}
  if (pass) api("GET").then(function (j) { start(j.catalog); }).catch(function () { pass = ""; });
})();
