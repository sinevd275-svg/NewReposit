/*
 * SEO: заголовок вкладки, описание для Google, canonical и Open Graph по языку.
 * Тексты меняйте здесь. Подключается на index.html и shop.html.
 */
(function () {
  "use strict";
  var SITE = "https://tepemokalicante.es";
  var SEO = {
    home: {
      title: {
        es: "TEPEMOK · Supermercado de productos del Este de Europa en Alicante",
        en: "TEPEMOK · Eastern European grocery store in Alicante",
        ru: "TEPEMOK · Русские, украинские и европейские продукты в Аликанте",
        uk: "TEPEMOK · Українські та європейські продукти в Аліканте",
      },
      description: {
        es: "Supermercado TEPEMOK en Alicante: productos ucranianos, polacos, bálticos, rusos, armenios y georgianos. C. José Gutiérrez Petén, 45. Tienda online con entrega a domicilio.",
        en: "TEPEMOK supermarket in Alicante: Ukrainian, Polish, Baltic, Russian, Armenian and Georgian products. C. José Gutiérrez Petén, 45. Online shop with home delivery.",
        ru: "Супермаркет TEPEMOK в Аликанте: украинские, польские, прибалтийские, русские, армянские и грузинские продукты. C. José Gutiérrez Petén, 45. Интернет-магазин с доставкой на дом.",
        uk: "Супермаркет TEPEMOK в Аліканте: українські, польські, балтійські, вірменські та грузинські продукти. C. José Gutiérrez Petén, 45. Інтернет-магазин з доставкою додому.",
      },
    },
    shop: {
      title: {
        es: "Tienda online TEPEMOK · Entrega a domicilio en Alicante",
        en: "TEPEMOK online shop · Home delivery in Alicante",
        ru: "Интернет-магазин TEPEMOK · Доставка на дом в Аликанте",
        uk: "Інтернет-магазин TEPEMOK · Доставка додому в Аліканте",
      },
      description: {
        es: "Compre online productos ucranianos, polacos, bálticos, rusos, armenios y georgianos con entrega a domicilio en Alicante o recogida en tienda.",
        en: "Buy Ukrainian, Polish, Baltic, Russian, Armenian and Georgian groceries online with home delivery in Alicante or in-store pick-up.",
        ru: "Закажите украинские, польские, прибалтийские, русские, армянские и грузинские продукты онлайн с доставкой по Аликанте или самовывозом.",
        uk: "Замовте українські, польські, балтійські, вірменські та грузинські продукти онлайн з доставкою по Аліканте або самовивозом.",
      },
    },
  };

  function setMeta(sel, attr, val) { var n = document.querySelector(sel); if (n) n.setAttribute(attr, val); }

  // Поисковым роботам без ?lang показываем испанскую версию (как указано в hreflang)
  window.isBot = /bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent || "");

  window.applySeo = function (page, lang) {
    var p = SEO[page]; if (!p) return;
    var title = p.title[lang] || p.title.es, desc = p.description[lang] || p.description.es;
    var path = page === "home" ? "/" : "/" + page + ".html";
    // canonical = язык из адреса (?lang=…); без него это основная испанская версия
    var q = new URLSearchParams(location.search).get("lang");
    var url = SITE + path + (q && q !== "es" && SEO[page].title[q] ? "?lang=" + q : "");
    document.title = title;
    setMeta('meta[name="description"]', "content", desc);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:locale"]', "content", { es: "es_ES", en: "en_GB", ru: "ru_RU", uk: "uk_UA" }[lang] || "es_ES");
    setMeta('link[rel="canonical"]', "href", url);
  };
})();
