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
  googleMapsUrl: "https://maps.google.com/?cid=4918276054801401603",

  // Необязательно: точные координаты входа (уточняют кнопки Apple Maps / Waze).
  // В Google Maps: правый клик по точке → нажать на координаты, они скопируются.
  // Пример: geo: { lat: 38.3500, lng: -0.4850 },
  geo: null,

  // TODO: контакты. Пустые значения ("") автоматически скрываются на сайте.
  phone: "", // TODO, например: "+34 600 000 000"
  whatsapp: "", // TODO
  telegram: "", // например: "tienda_alicante" (без @)
  email: "",
  instagram: "", // например: "tienda_alicante"
  facebook: "", // полная ссылка

  // Часы работы. 0 = воскресенье, 1 = понедельник ... 6 = суббота.
  // null — выходной. Можно указать перерыв: [["09:00","14:00"],["17:00","21:00"]]
  // Пока часы не заполнены (hours: null), блок с часами и статус «открыто/закрыто» скрыты.
  // TODO: заполнить по образцу:
  // hours: {
  //   1: [["10:00", "21:00"]],
  //   2: [["10:00", "21:00"]],
  //   3: [["10:00", "21:00"]],
  //   4: [["10:00", "21:00"]],
  //   5: [["10:00", "21:00"]],
  //   6: [["10:00", "21:00"]],
  //   0: [["10:00", "15:00"]],
  // },
  hours: null,

  // Короткое описание под названием
  tagline: {
    es: "Supermercado de comida rusa y ucraniana en Alicante",
    en: "Russian and Ukrainian grocery store in Alicante",
    ru: "Супермаркет русских и украинских продуктов в Аликанте",
    uk: "Супермаркет українських та російських продуктів в Аліканте",
  },

  // ---------------- КАК ДОБРАТЬСЯ ----------------
  // Ориентир рядом с магазином — показывается над картой.
  landmark: {
    es: "Junto a [punto de referencia, p. ej. Mercado Central]", // TODO
    ru: "Рядом с [ориентир, например, Центральный рынок]",
    uk: "Поруч із [орієнтир, наприклад, Центральний ринок]",
  },

  // Пошаговая инструкция. photo — необязательное фото (img/route/1.jpg и т.д.).
  // Если фото нет, вместо него показывается значок icon.
  route: [
    {
      icon: "🚌",
      photo: "img/route/1.jpg",
      text: {
        es: "Baje en la parada de autobús / TRAM «[nombre de la parada]» (líneas [X, Y]).",
        ru: "Выйдите на остановке автобуса / трамвая «[название остановки]» (маршруты [X, Y]).",
        uk: "Вийдіть на зупинці автобуса / трамвая «[назва зупинки]» (маршрути [X, Y]).",
      },
    },
    {
      icon: "🚶",
      photo: "img/route/2.jpg",
      text: {
        es: "Camine unos 100 m por la calle [nombre] en dirección a [referencia].",
        ru: "Пройдите около 100 м по улице [название] в сторону [ориентир].",
        uk: "Пройдіть близько 100 м вулицею [назва] в напрямку [орієнтир].",
      },
    },
    {
      icon: "↪️",
      photo: "img/route/3.jpg",
      text: {
        es: "Gire a la derecha en el cruce con [calle], junto a [farmacia / café].",
        ru: "Поверните направо на перекрёстке с [улица], возле [аптека / кафе].",
        uk: "Поверніть праворуч на перехресті з [вулиця], біля [аптека / кафе].",
      },
    },
    {
      icon: "🏪",
      photo: "img/route/4.jpg",
      text: {
        es: "Calle José Gutiérrez Petén, n.º 45: busque nuestro letrero TEPEMOK.",
        ru: "Улица José Gutiérrez Petén, дом 45 — ищите нашу вывеску TEPEMOK.",
        uk: "Вулиця José Gutiérrez Petén, будинок 45 — шукайте нашу вивіску TEPEMOK.",
      },
    },
  ],

  // Дополнительно: транспорт и парковка. Пустую строку можно удалить.
  transport: [
    {
      icon: "🚍",
      text: {
        es: "Autobús: líneas [X, Y] — parada «[nombre]».", // TODO
        ru: "Автобус: маршруты [X, Y] — остановка «[название]».",
        uk: "Автобус: маршрути [X, Y] — зупинка «[назва]».",
      },
    },
    {
      icon: "🚊",
      text: {
        es: "TRAM: línea [L] — parada «[nombre]».",
        ru: "Трамвай (TRAM): линия [L] — остановка «[название]».",
        uk: "Трамвай (TRAM): лінія [L] — зупинка «[назва]».",
      },
    },
    {
      icon: "🅿️",
      text: {
        es: "Aparcamiento: zona azul en la calle / parking público a 200 m.",
        ru: "Парковка: синяя зона на улице / общественный паркинг в 200 м.",
        uk: "Паркування: синя зона на вулиці / громадський паркінг за 200 м.",
      },
    },
  ],

  // ---------------- АССОРТИМЕНТ ----------------
  // Добавляйте новые категории по образцу. photo — необязательно.
  assortment: [
    {
      icon: "🥟",
      title: { es: "Congelados", ru: "Замороженные продукты", uk: "Заморожені продукти" },
      items: {
        es: "Pelmeni, varéniki, blinis rellenos, sirniki",
        ru: "Пельмени, вареники, блинчики с начинкой, сырники",
        uk: "Пельмені, вареники, млинці з начинкою, сирники",
      },
    },
    {
      icon: "🥛",
      title: { es: "Lácteos", ru: "Молочные продукты", uk: "Молочні продукти" },
      items: {
        es: "Tvorog (requesón), kéfir, smetana, ryazhenka, quesos",
        ru: "Творог, кефир, сметана, ряженка, сыры",
        uk: "Сир кисломолочний, кефір, сметана, ряжанка, сири",
      },
    },
    {
      icon: "🥓",
      title: { es: "Embutidos y salo", ru: "Колбасы и сало", uk: "Ковбаси та сало" },
      items: {
        es: "Salchichas, embutidos ahumados, salo, carnes curadas",
        ru: "Колбасы, сосиски, копчёности, сало",
        uk: "Ковбаси, сосиски, копченості, сало",
      },
    },
    {
      icon: "🐟",
      title: { es: "Pescado y caviar", ru: "Рыба и икра", uk: "Риба та ікра" },
      items: {
        es: "Arenque, pescado seco y ahumado, caviar rojo, conservas",
        ru: "Сельдь, вяленая и копчёная рыба, красная икра, консервы",
        uk: "Оселедець, в'ялена та копчена риба, червона ікра, консерви",
      },
    },
    {
      icon: "🍞",
      title: { es: "Pan y repostería", ru: "Хлеб и выпечка", uk: "Хліб та випічка" },
      items: {
        es: "Pan de centeno, pan Borodinsky, tartas, pasteles",
        ru: "Ржаной и бородинский хлеб, торты, пирожные",
        uk: "Житній та бородинський хліб, торти, тістечка",
      },
    },
    {
      icon: "🌾",
      title: { es: "Cereales y despensa", ru: "Крупы и бакалея", uk: "Крупи та бакалія" },
      items: {
        es: "Trigo sarraceno (grechka), sémola, harina, especias",
        ru: "Гречка, манка, пшено, мука, специи",
        uk: "Гречка, манка, пшоно, борошно, спеції",
      },
    },
    {
      icon: "🥒",
      title: { es: "Conservas caseras", ru: "Консервация", uk: "Консервація" },
      items: {
        es: "Pepinillos y tomates en salmuera, chucrut, adjika, mermeladas",
        ru: "Солёные огурцы и помидоры, квашеная капуста, аджика, варенье",
        uk: "Солоні огірки та помідори, квашена капуста, аджика, варення",
      },
    },
    {
      icon: "🍬",
      title: { es: "Dulces", ru: "Сладости", uk: "Солодощі" },
      items: {
        es: "Bombones, pryaniki, halva, galletas, chocolate",
        ru: "Конфеты, пряники, халва, печенье, шоколад",
        uk: "Цукерки, пряники, халва, печиво, шоколад",
      },
    },
    {
      icon: "🥤",
      title: { es: "Bebidas", ru: "Напитки", uk: "Напої" },
      items: {
        es: "Kvas, zumos, compotas, té, agua mineral",
        ru: "Квас, соки, компоты, чай, минеральная вода",
        uk: "Квас, соки, компоти, чай, мінеральна вода",
      },
    },
  ],
};
