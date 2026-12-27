(function () {
  "use strict";
  var S = window.STORE;
  var LANGS = ["es", "en", "ru", "uk"];
  var lang = pickLang();

  function $(id) { return document.getElementById(id); }
  function t(key) { return (window.I18N[lang] || window.I18N.es)[key]; }
  function loc(obj) { return obj ? (obj[lang] || obj.es || "") : ""; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function digits(s) { return (s || "").replace(/[^\d+]/g, ""); }

  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) >= 0) return q;
    if (window.isBot) return "es";
    try {
      var saved = localStorage.getItem("lang");
      if (LANGS.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    var nav = (navigator.languages || [navigator.language || "es"]).map(function (l) { return l.slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) {
      if (nav[i] === "uk") return "uk";
      if (nav[i] === "ru" || nav[i] === "be") return "ru";
      if (nav[i] === "es" || nav[i] === "ca") return "es";
      if (nav[i] === "en") return "en";
    }
    return "es";
  }

  var fullAddress = S.address.street + ", " + S.address.postalCode + " " + S.address.city;
  var placeQuery = S.name + ", " + fullAddress;
  var dest = S.geo ? S.geo.lat + "," + S.geo.lng : placeQuery;

  /* ---------- static (language-independent) parts ---------- */
  function renderStatic() {
    document.querySelectorAll('[data-store="name"]').forEach(function (n) { n.textContent = S.name; });
    document.querySelectorAll(".hero__title").forEach(function (n) { n.textContent = S.heroName || S.name; });
    $("hero-logo").src = S.logo;
    $("hero-logo").alt = S.name;
    ["hero-address", "dir-address", "c-address"].forEach(function (id) { $(id).textContent = fullAddress; });
    $("year").textContent = new Date().getFullYear();

    // Карта Google грузится только по нажатию (без этого Google ставит cookies без согласия)
    $("map-load").onclick = function () {
      $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(placeQuery) + "&z=17&output=embed";
      $("map").hidden = false;
      $("map-load").hidden = true;
    };
    $("nav-google").href = S.googleMapsUrl ||
      "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(dest);
    $("nav-apple").href = "https://maps.apple.com/?daddr=" + encodeURIComponent(dest) + "&q=" + encodeURIComponent(S.name);
    $("nav-waze").href = S.geo
      ? "https://waze.com/ul?ll=" + encodeURIComponent(dest) + "&navigate=yes"
      : "https://waze.com/ul?q=" + encodeURIComponent(fullAddress) + "&navigate=yes";

    if (S.phone) {
      $("cta-call").href = $("c-phone").href = "tel:" + digits(S.phone);
      $("c-phone").textContent = S.phone;
    } else {
      $("cta-call").hidden = $("c-phone-wrap").hidden = $("c-phone-label").hidden = true;
    }
    if (S.phone2) {
      $("c-phone2").href = "tel:" + digits(S.phone2);
      $("c-phone2").textContent = S.phone2;
      $("c-phone2-wrap").hidden = false;
    }
    if (S.email) {
      $("c-email").href = "mailto:" + S.email;
      $("c-email").textContent = S.email;
    } else {
      $("c-email-label").hidden = $("c-email-wrap").hidden = true;
    }
    if (S.whatsapp) $("cta-wa").href = "https://wa.me/" + digits(S.whatsapp).replace("+", "");
    else $("cta-wa").hidden = true;

    var social = $("social");
    var links = [
      S.whatsapp && ["WhatsApp", "https://wa.me/" + digits(S.whatsapp).replace("+", ""), "wa"],
      S.telegram && ["Telegram", "https://t.me/" + S.telegram, "tg"],
      S.instagram && ["Instagram", "https://instagram.com/" + S.instagram, "ig"],
      S.facebook && ["Facebook", S.facebook, "fb"],
    ].filter(Boolean);
    links.forEach(function (l) {
      var a = el("a", "chip chip--" + l[2], l[0]);
      a.href = l[1];
      if (l[2] !== "mail") { a.target = "_blank"; a.rel = "noopener"; }
      social.appendChild(a);
    });
    if (!links.length) $("social-block").hidden = true;
    if (!S.hours) $("hours-block").hidden = $("status").hidden = true;

    $("copy-address").addEventListener("click", function () {
      var btn = this;
      var done = function () {
        btn.textContent = t("copied");
        setTimeout(function () { btn.textContent = t("copy"); }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(fullAddress).then(done, function () {});
    });

    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
    });

    injectSchema();
  }

  /* ---------- language-dependent parts ---------- */
  function render() {
    document.documentElement.lang = t("htmlLang");
    document.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = t(n.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    $("tagline").textContent = loc(S.tagline);
    if (window.applySeo) window.applySeo("home", lang); else document.title = S.name + " · " + loc(S.tagline);
    $("landmark").textContent = loc(S.landmark);

    // assortment
    var grid = $("assortment-grid");
    grid.innerHTML = "";
    S.assortment.forEach(function (c) {
      var card = el(c.shopCat ? "a" : "article", "card" + (c.shopCat ? " card--link" : ""));
      if (c.shopCat) card.href = "shop.html#cat=" + c.shopCat;
      if (c.photo) {
        var img = el("img", "card__photo");
        img.src = c.photo; img.alt = loc(c.title); img.loading = "lazy";
        card.appendChild(img);
      } else {
        card.appendChild(el("div", "card__icon", c.icon || "🛒"));
      }
      card.appendChild(el("h3", "card__title", loc(c.title)));
      card.appendChild(el("p", "card__items", loc(c.items)));
      grid.appendChild(card);
    });

    // route steps
    var steps = $("steps");
    steps.innerHTML = "";
    S.route.forEach(function (s, i) {
      var li = el("li", "step");
      var media = el("div", "step__media");
      var icon = el("span", "step__icon", s.icon || "➡️");
      media.appendChild(icon);
      if (s.photo) {
        var img = new Image();
        img.className = "step__photo";
        img.alt = "";
        img.loading = "lazy";
        img.onload = function () { media.classList.add("has-photo"); };
        img.src = s.photo;
        media.appendChild(img);
      }
      var body = el("div", "step__body");
      body.appendChild(el("span", "step__num", String(i + 1)));
      body.appendChild(el("p", null, loc(s.text)));
      li.appendChild(media);
      li.appendChild(body);
      steps.appendChild(li);
    });

    // transport
    var tr = $("transport");
    tr.innerHTML = "";
    (S.transport || []).forEach(function (x) {
      var li = el("li");
      li.appendChild(el("span", "transport__icon", x.icon));
      var txt = el("span", null, loc(x.text));
      if (x.link) {
        txt.appendChild(document.createTextNode(" "));
        var a = el("a", null, loc(x.linkText) || x.link);
        a.href = x.link; a.target = "_blank"; a.rel = "noopener";
        txt.appendChild(a);
      }
      li.appendChild(txt);
      tr.appendChild(li);
    });

    renderHours();
  }

  /* ---------- hours & open/closed status (Madrid time) ---------- */
  function madridNow() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
    return { day: day, time: (o.hour === "24" ? "00" : o.hour) + ":" + o.minute };
  }

  function renderHours() {
    if (!S.hours) return;
    var now = madridNow();
    var table = $("hours");
    table.innerHTML = "";
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var tr = el("tr");
      if (d === now.day) tr.className = "is-today";
      var name = t("days")[d] + (d === now.day ? " (" + t("today") + ")" : "");
      tr.appendChild(el("th", null, name));
      var slots = S.hours[d];
      tr.appendChild(el("td", null, slots ? slots.map(function (s) { return s[0] + "–" + s[1]; }).join(", ") : t("closed")));
      table.appendChild(tr);
    });

    var status = $("status");
    var today = S.hours[now.day] || [];
    var open = today.filter(function (s) { return now.time >= s[0] && now.time < s[1]; })[0];
    if (open) {
      status.className = "status status--open";
      status.textContent = t("openNow") + " · " + t("closesAt") + " " + open[1];
    } else {
      var next = today.filter(function (s) { return now.time < s[0]; })[0];
      status.className = "status status--closed";
      status.textContent = t("closedNow") + (next ? " · " + t("opensAt") + " " + next[0] : "");
    }
  }

  function setLang(l) {
    if (LANGS.indexOf(l) < 0) return;
    lang = l;
    try { localStorage.setItem("lang", l); } catch (e) {}
    var url = new URL(location.href);
    url.searchParams.set("lang", l);
    history.replaceState(null, "", url);
    render();
  }

  /* ---------- structured data for Google ---------- */
  function injectSchema() {
    var dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var spec = [];
    Object.keys(S.hours || {}).forEach(function (d) {
      (S.hours[d] || []).forEach(function (s) {
        spec.push({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: s[0], closes: s[1] });
      });
    });
    var data = {
      "@context": "https://schema.org",
      "@type": "GroceryStore",
      name: S.name,
      alternateName: ["TEREMOK", "Teremok", "Teremok Alicante", "Теремок"],
      image: new URL(S.logo, location.href).href,
      url: S.siteUrl || location.origin + "/",
      telephone: S.phone || undefined,
      email: S.email || undefined,
      description: loc(S.tagline),
      logo: new URL("img/icon-512.png", location.href).href,
      contactPoint: [S.phone, S.phone2].filter(Boolean).map(function (n) { return { "@type": "ContactPoint", telephone: n, contactType: "customer service", availableLanguage: ["es", "ru", "uk", "en"] }; }),
      currenciesAccepted: "EUR",
      paymentAccepted: "Cash, Credit Card, Contactless",
      address: {
        "@type": "PostalAddress",
        streetAddress: S.address.street,
        postalCode: S.address.postalCode,
        addressLocality: S.address.city,
        addressRegion: S.address.region,
        addressCountry: S.address.country,
      },
      geo: S.geo ? { "@type": "GeoCoordinates", latitude: S.geo.lat, longitude: S.geo.lng } : undefined,
      hasMap: S.googleMapsUrl || undefined,
      openingHoursSpecification: spec.length ? spec : undefined,
    };
    var sc = document.createElement("script");
    sc.type = "application/ld+json";
    sc.textContent = JSON.stringify(data);
    document.head.appendChild(sc);
  }

  renderStatic();
  render();
  // Картинки карточек ассортимента, загруженные в админке (data/catalog.json → homePhotos).
  fetch("data/catalog.json").then(function (r) { return r.json(); }).then(function (c) {
    var hp = c.homePhotos || {}, changed = false;
    S.assortment.forEach(function (a) { if (a.shopCat && hp[a.shopCat]) { a.photo = hp[a.shopCat]; changed = true; } });
    if (changed) render();
  }).catch(function () {});
  setInterval(renderHours, 60000);
})();
