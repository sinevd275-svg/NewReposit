/*
 * ============================================================
 *  ДАННЫЕ МАГАЗИНА — редактируйте только этот файл.
 *  DATOS DE LA TIENDA — edite solo este archivo.
 *
 *  Тексты задаются на трёх языках: es (испанский), ru (русский), uk (украинский).
 *  Всё, что помечено TODO, нужно заменить на реальные данные.
 * ============================================================
 */
window.STORE = {
  // Название (из карточки Google Maps)
  name: "TEPEMOK",
  heroName: "TEPEMOK",            // заголовок на главной: так задумано хозяйкой (как на логотипе)

  // Логотип: положите файл в папку img/ (например, фото/скан вывески) и укажите путь.
  logo: "img/logo.png",

  // Адрес (из карточки Google Maps)
  address: {
    street: "C. José Gutiérrez Petén, 45",
    postalCode: "03004",
    city: "Alicante",
    region: "Alicante",
    country: "ES",
  },

  // Карточка магазина в Google Maps (ссылка открывает именно её).
  siteUrl: "https://tepemokalicante.es", // основной адрес сайта (для Google)
  googleMapsUrl: "https://maps.google.com/?cid=4918276054801401603",

  // Необязательно: точные координаты входа (уточняют кнопки Apple Maps / Waze).
  // В Google Maps: правый клик по точке → нажать на координаты, они скопируются.
  // Пример: geo: { lat: 38.3500, lng: -0.4850 },
  geo: null,

  // TODO: контакты. Пустые значения ("") автоматически скрываются на сайте.
  phone: "+34 611 40 91 19",
  phone2: "+34 611 45 46 46", // второй телефон (необязательно)
  whatsapp: "", // TODO
  telegram: "", // например: "tienda_alicante" (без @)
  email: "tepemokalicante@gmail.com",
  instagram: "", // например: "tienda_alicante"
  facebook: "", // полная ссылка

  // ЮРИДИЧЕСКИЕ ДАННЫЕ ВЛАДЕЛЬЦА (для legal.html: Aviso legal, условия продажи, конфиденциальность).
  // Пока поле пустое, на странице показывается жёлтая пометка [ЗАПОЛНИТЬ].
  // Тексты — черновик: перед запуском их должен проверить юрист или gestor.
  legal: {
    holder: "",   // TODO: имя и фамилии (autónoma) или razón social компании
    nif: "",      // TODO: NIF / CIF
    domicile: "", // TODO: domicilio fiscal (может отличаться от адреса магазина)
    email: "",    // TODO: e-mail для клиентов и запросов по данным (если пусто — берётся email выше)
    phone: "",    // если пусто — берётся phone выше
    registry: "", // только для компании: данные Registro Mercantil; для autónoma поставить "-"
    updated: "2026-12-17", // дата последнего изменения текстов
  },

  // Часы работы. 0 = воскресенье, 1 = понедельник ... 6 = суббота.
  // null — выходной. Можно указать перерыв: [["09:00","14:00"],["17:00","21:00"]]
  hours: {
    1: [["09:45", "21:00"]],
    2: [["09:45", "21:00"]],
    3: [["09:45", "21:00"]],
    4: [["09:45", "21:00"]],
    5: [["09:45", "21:00"]],
    6: [["09:45", "21:00"]],
    0: [["12:00", "20:00"]],
  },

  // Короткое описание под названием
  tagline: {
    es: "Supermercado de productos ucranianos, polacos, lituanos, letones, estonios, rusos, armenios, georgianos y de otros países",
    en: "Supermarket of Ukrainian, Polish, Lithuanian, Latvian, Estonian, Russian, Armenian, Georgian and other countries' products",
    ru: "Супермаркет украинских, польских, литовских, латвийских, эстонских, русских, армянских, грузинских продуктов и продуктов других стран",
    uk: "Супермаркет українських, польських, литовських, латвійських, естонських, російських, вірменських, грузинських продуктів і продуктів інших країн",
  },

  // ---------------- КАК ДОБРАТЬСЯ ----------------
  // Ориентир рядом с магазином — показывается над картой.
  landmark: {
    es: "A 5 minutos a pie del Mercado Central",
    en: "5 minutes' walk from the Mercado Central",
    ru: "В 5 минутах ходьбы от Центрального рынка (Mercado Central)",
    uk: "За 5 хвилин пішки від Центрального ринку (Mercado Central)",
  },

  // Пошаговая инструкция. photo — необязательное фото (img/route/1.jpg и т.д.).
  // Если фото нет, вместо него показывается значок icon.
  route: [
    {
      icon: "🚌",
      photo: "img/route/1.jpg",
      text: {
        es: "Llegue en autobús o TRAM a una de las paradas cercanas: Calderón–Pl. España (línea 08), Mercado–Calderón (L24), Plaza Tordera (04), Jaime II 1 – Estación Mercado (L23) o Mercat (TRAM L2).",
        en: "Take a bus or the TRAM to one of the nearby stops: Calderón–Pl. España (line 08), Mercado–Calderón (L24), Plaza Tordera (04), Jaime II 1 – Estación Mercado (L23) or Mercat (TRAM L2).",
        ru: "Доезжайте на автобусе или трамвае до одной из ближайших остановок: Calderón–Pl. España (автобус 08), Mercado–Calderón (L24), Plaza Tordera (04), Jaime II 1 – Estación Mercado (L23) или Mercat (трамвай L2).",
        uk: "Доїжджайте автобусом або трамваєм до однієї з найближчих зупинок: Calderón–Pl. España (автобус 08), Mercado–Calderón (L24), Plaza Tordera (04), Jaime II 1 – Estación Mercado (L23) або Mercat (трамвай L2).",
      },
    },
    {
      icon: "🚶",
      photo: "img/route/2.jpg",
      text: {
        es: "Desde la parada son de 3 a 7 minutos a pie. Los botones Google Maps, Apple Maps y Waze de arriba le muestran la ruta.",
        en: "From the stop it is a 3–7 minute walk. The Google Maps, Apple Maps and Waze buttons above show you the way.",
        ru: "От остановки 3–7 минут пешком. Кнопки Google Maps, Apple Maps и Waze выше покажут маршрут.",
        uk: "Від зупинки 3–7 хвилин пішки. Кнопки Google Maps, Apple Maps і Waze вище покажуть маршрут.",
      },
    },
    {
      icon: "🏪",
      photo: "img/route/4.jpg",
      text: {
        es: "Calle José Gutiérrez Petén, n.º 45: busque nuestro letrero TEPEMOK. Entrada accesible para sillas de ruedas.",
        en: "Calle José Gutiérrez Petén, 45: look for our TEPEMOK sign. Wheelchair-accessible entrance.",
        ru: "Улица José Gutiérrez Petén, дом 45 — ищите нашу вывеску TEPEMOK. Вход доступен для инвалидных колясок.",
        uk: "Вулиця José Gutiérrez Petén, будинок 45 — шукайте нашу вивіску TEPEMOK. Вхід доступний для інвалідних візків.",
      },
    },
  ],

  // Дополнительно: транспорт и парковка. Пустую строку можно удалить.
  transport: [
    {
      icon: "🚍",
      text: {
        es: "Autobús 08: parada Calderón–Pl. España, 5 min a pie. Autobús L24: parada Mercado–Calderón, 5 min. Autobús 04: parada Plaza Tordera, 3 min. Autobús L23: parada Jaime II 1 – Estación Mercado, 7 min.",
        en: "Bus 08: Calderón–Pl. España stop, 5 min walk. Bus L24: Mercado–Calderón stop, 5 min. Bus 04: Plaza Tordera stop, 3 min. Bus L23: Jaime II 1 – Estación Mercado stop, 7 min.",
        ru: "Автобус 08: остановка Calderón–Pl. España, 5 мин пешком. Автобус L24: остановка Mercado–Calderón, 5 мин. Автобус 04: остановка Plaza Tordera, 3 мин. Автобус L23: остановка Jaime II 1 – Estación Mercado, 7 мин.",
        uk: "Автобус 08: зупинка Calderón–Pl. España, 5 хв пішки. Автобус L24: зупинка Mercado–Calderón, 5 хв. Автобус 04: зупинка Plaza Tordera, 3 хв. Автобус L23: зупинка Jaime II 1 – Estación Mercado, 7 хв.",
      },
    },
    {
      icon: "🚊",
      text: {
        es: "TRAM: línea 2, parada Mercat, 6 min a pie.",
        en: "TRAM: line 2, Mercat stop, 6 min walk.",
        ru: "Трамвай (TRAM): линия 2, остановка Mercat, 6 мин пешком.",
        uk: "Трамвай (TRAM): лінія 2, зупинка Mercat, 6 хв пішки.",
      },
    },
    {
      icon: "🅿️",
      text: {
        es: "Aparcamiento: solo de pago, en la calle o en parkings cercanos. En horas punta puede costar encontrar sitio. Parking de pago cercano:",
        en: "Parking: paid only, on the street or in nearby car parks. It can be hard to find a space at peak times. Nearby paid car park:",
        ru: "Парковка: только платная, на улице или в ближайших паркингах. В часы пик найти место бывает сложно. Платный паркинг рядом:",
        uk: "Паркування: лише платне, на вулиці або в найближчих паркінгах. У години пік знайти місце буває складно. Платний паркінг поруч:",
      },
      link: "https://maps.app.goo.gl/tn8CZ6LapBWpnsct8",
      linkText: { es: "Parking La Lonja (mapa)", en: "La Lonja car park (map)", ru: "Parking La Lonja (на карте)", uk: "Parking La Lonja (на мапі)" },
    },
    {
      icon: "💳",
      text: {
        es: "En la tienda se acepta pago con tarjeta y sin contacto (NFC).",
        en: "Card and contactless (NFC) payments accepted in store.",
        ru: "В магазине можно оплатить банковской картой и бесконтактно (NFC).",
        uk: "У магазині можна оплатити банківською карткою та безконтактно (NFC).",
      },
    },
  ],

  // ---------------- АССОРТИМЕНТ ----------------
  // Добавляйте новые категории по образцу. photo — необязательно.
  assortment: [
    {
      icon: "🥟",
      shopCat: "frozen", // категория в магазине (id из data/catalog.json)
      title: { es: "Congelados", ru: "Замороженные продукты", uk: "Заморожені продукти" },
      items: {
        es: "Pelmeni, varéniki, blinis rellenos, sirniki",
        ru: "Пельмени, вареники, блинчики с начинкой, сырники",
        uk: "Пельмені, вареники, млинці з начинкою, сирники",
      },
    },
    {
      icon: "🥛",
      shopCat: "dairy", // категория в магазине (id из data/catalog.json)
      title: { es: "Lácteos", ru: "Молочные продукты", uk: "Молочні продукти" },
      items: {
        es: "Tvorog (requesón), kéfir, smetana, ryazhenka, quesos",
        ru: "Творог, кефир, сметана, ряженка, сыры",
        uk: "Сир кисломолочний, кефір, сметана, ряжанка, сири",
      },
    },
    {
      icon: "🥓",
      shopCat: "meat", // категория в магазине (id из data/catalog.json)
      title: { es: "Embutidos y salo", ru: "Колбасы и сало", uk: "Ковбаси та сало" },
      items: {
        es: "Salchichas, embutidos ahumados, salo, carnes curadas",
        ru: "Колбасы, сосиски, копчёности, сало",
        uk: "Ковбаси, сосиски, копченості, сало",
      },
    },
    {
      icon: "🐟",
      shopCat: "fish", // категория в магазине (id из data/catalog.json)
      title: { es: "Pescado y caviar", ru: "Рыба и икра", uk: "Риба та ікра" },
      items: {
        es: "Arenque, pescado seco y ahumado, caviar rojo, conservas",
        ru: "Сельдь, вяленая и копчёная рыба, красная икра, консервы",
        uk: "Оселедець, в'ялена та копчена риба, червона ікра, консерви",
      },
    },
    {
      icon: "🍞",
      shopCat: "bakery", // категория в магазине (id из data/catalog.json)
      title: { es: "Pan y repostería", ru: "Хлеб и выпечка", uk: "Хліб та випічка" },
      items: {
        es: "Pan de centeno, pan Borodinsky, tartas, pasteles",
        ru: "Ржаной и бородинский хлеб, торты, пирожные",
        uk: "Житній та бородинський хліб, торти, тістечка",
      },
    },
    {
      icon: "🌾",
      shopCat: "pantry", // категория в магазине (id из data/catalog.json)
      title: { es: "Cereales y despensa", ru: "Крупы и бакалея", uk: "Крупи та бакалія" },
      items: {
        es: "Trigo sarraceno (grechka), sémola, harina, especias",
        ru: "Гречка, манка, пшено, мука, специи",
        uk: "Гречка, манка, пшоно, борошно, спеції",
      },
    },
    {
      icon: "🥒",
      shopCat: "canned", // категория в магазине (id из data/catalog.json)
      title: { es: "Conservas caseras", ru: "Консервация", uk: "Консервація" },
      items: {
        es: "Pepinillos y tomates en salmuera, chucrut, adjika, mermeladas",
        ru: "Солёные огурцы и помидоры, квашеная капуста, аджика, варенье",
        uk: "Солоні огірки та помідори, квашена капуста, аджика, варення",
      },
    },
    {
      icon: "🍬",
      shopCat: "sweets", // категория в магазине (id из data/catalog.json)
      title: { es: "Dulces", ru: "Сладости", uk: "Солодощі" },
      items: {
        es: "Bombones, pryaniki, halva, galletas, chocolate",
        ru: "Конфеты, пряники, халва, печенье, шоколад",
        uk: "Цукерки, пряники, халва, печиво, шоколад",
      },
    },
    {
      icon: "🥤",
      shopCat: "drinks", // категория в магазине (id из data/catalog.json)
      title: { es: "Bebidas", ru: "Напитки", uk: "Напої" },
      items: {
        es: "Kvas, zumos, compotas, té, agua mineral",
        ru: "Квас, соки, компоты, чай, минеральная вода",
        uk: "Квас, соки, компоти, чай, мінеральна вода",
      },
    },
    {
      icon: "🍷",
      shopCat: "alcohol",
      title: { es: "Bebidas alcohólicas", en: "Alcoholic drinks", ru: "Алкоголь", uk: "Алкоголь" },
      items: {
        es: "Vodka, cerveza, vino y cava (solo mayores de 18 años)",
        en: "Vodka, beer, wine and cava (18+ only)",
        ru: "Водка, пиво, вино и игристое (только 18+)",
        uk: "Горілка, пиво, вино та ігристе (тільки 18+)",
      },
    },
    {
      icon: "🥨",
      shopCat: "snacks",
      title: { es: "Snacks", en: "Snacks", ru: "Снеки", uk: "Снеки" },
      items: {
        es: "Patatas fritas, picatostes, palitos, semillas y frutos secos",
        en: "Crisps, croutons, sticks, seeds and nuts",
        ru: "Чипсы, сухарики, палочки, семечки и орехи",
        uk: "Чипси, сухарики, палички, насіння та горіхи",
      },
    },
  ],
};
