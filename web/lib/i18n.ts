import type { Category } from "./products";

export type Lang = "en" | "nl";

// Text between *stars* is set in the brand's italic accent.
const en = {
  lang: "en" as Lang,
  base: "",
  catSlug: { necklaces: "necklaces", rings: "rings", earrings: "earrings" } as Record<Category, string>,
  catName: { necklaces: "Necklaces", rings: "Rings", earrings: "Earrings" } as Record<Category, string>,
  catOne: { necklaces: "Necklace", rings: "Ring", earrings: "Earrings" } as Record<Category, string>,
  all: "All",
  notice: "Free surprise gift with every order · Free shipping in the Netherlands",
  nav: { main: "Main", story: "Our story", home: "Home", breadcrumb: "Breadcrumb", categories: "Categories" },
  switchLang: { label: "NL", hreflang: "nl", aria: "Bekijk deze pagina in het Nederlands" },
  shopOnEtsy: "Shop on Etsy",
  meta: {
    title: "Éclat by Sev – Gold Plated Jewelry, Curated in Utrecht",
    description: "Gold plated jewelry from small ateliers in Istanbul, curated in the Netherlands. Minimalist and statement necklaces, rings and earrings.",
  },
  hero: {
    lede: "Éclat — French for radiance",
    title: "Gold that lifts the *simplest* look",
    intro: "Minimalist and statement jewelry from small ateliers in Istanbul, curated in Utrecht. For coffee runs, city drives and everything in between.",
    cta: "Shop the collection",
  },
  perks: { aria: "Why shop with us", items: ["Free surprise gift", "Free NL shipping", "Gift-ready packaging"] },
  shop: {
    title: "The *pieces*",
    intro: "Every piece is gold plated, handled with care and packed in a gift box. Tap any piece to order it on Etsy.",
    filter: "Filter by category",
    view: "View on Etsy",
    water: "Water resistant",
    byCat: "Shop by category:",
    and: "and",
    also: "Also in the collection:",
    seeAll: "See everything on Etsy",
  },
  night: { aria: "Quote", quote: "Even grey days deserve a little *sparkle*.", from: "— from our Instagram, @eclatbysev" },
  story: {
    hey: "Hey, I'm Sev",
    title: "A new chapter, a *curated* eye",
    paras: [
      "Éclat by Sev began with a new chapter of life in the Netherlands. After more than a decade in luxury fashion in Türkiye, I wanted to bring that experience and curatorial eye to a collection shaped by my love of refined details and effortless style.",
      "The idea is simple: the right piece of jewelry can elevate even the simplest look, no special occasion required. Something subtle with a white shirt, something bolder with a black dress, or the piece you instinctively reach for again and again.",
      "Our gold plated jewelry has its roots in small ateliers across Istanbul, bringing minimalist and statement pieces together through one point of view.",
    ],
    sig: "With love, Sevcan",
    facts: [["Istanbul", "Small ateliers"], ["Utrecht", "Curated & shipped"], ["Europe", "Wide shipping"]],
    photoAlt: "Sculptural gold drop earrings",
  },
  review: {
    aria: "Customer review",
    stars: "5 out of 5 stars",
    who: "Julia · Etsy review, October 2026",
    more: "Read the full review",
    replied: "Sev replied:",
  },
  gift: {
    title: "Made for *giving*, or for keeping",
    items: [
      ["Gift box, always", "Every order arrives thoughtfully packed in a gift box, ready to hand over or to open yourself."],
      ["A little surprise", "Each package includes a free surprise gift, a small thank-you from Sev."],
      ["Shipped with care", "Free shipping within the Netherlands and delivery across Europe. Checkout is secure through Etsy."],
    ],
  },
  ig: { title: "Follow the *sparkle*", text: "New pieces, styling ideas and behind-the-scenes from Utrecht, first on Instagram." },
  footer: {
    about: "Timeless and elegant gold plated jewelry for everyday chic. Utrecht, the Netherlands.",
    shop: "Shop", allEtsy: "All on Etsy", brand: "Brand", gifting: "Gifting", shipping: "Shipping & returns", terms: "Terms & conditions", privacy: "Privacy policy", follow: "Follow",
    legal: "Orders, payment and returns are handled securely by Etsy.",
    legalOpen: "Secure payments by Mollie: iDEAL, card and Bancontact.",
  },
  cart: {
    add: "Add to bag", added: "Added", bag: "Your bag", open: "Open bag", close: "Close bag",
    empty: "Your bag is empty.", keep: "Keep browsing", remove: "Remove", qty: "Quantity",
    subtotal: "Subtotal", shipping: "Shipping", shipNote: "Free in the Netherlands, €9.95 elsewhere in the EU", total: "Total",
    checkout: "Checkout", preview: "Shop preview: payments are in test mode.",
    orEtsy: "or order on Etsy", soldOut: "Sold out",
  },
  checkout: {
    title: "Checkout", lede: "Almost yours",
    contact: "Contact", delivery: "Delivery address", summary: "Your order",
    firstName: "First name", lastName: "Last name", email: "Email", phone: "Phone (optional)",
    street: "Street and house number", postal: "Postal code", city: "City", country: "Country",
    terms: "I agree to the {terms} and the 14-day right of withdrawal.", termsLink: "terms & conditions",
    pay: "Continue to payment", paying: "One moment…",
    methods: "iDEAL, card, Bancontact and more, securely through Mollie.",
    errEmpty: "Your bag is empty.", errField: "Please fill in this field.", errEmail: "Please enter a valid email address.",
    errTerms: "Please agree to the terms to continue.", errServer: "We couldn't start the payment. Please try again in a moment.",
    errOff: "Payments aren't switched on yet. Please order on Etsy for now.",
    errStock: "Sorry, {name} just sold out. It has been taken out of your bag.",
    back: "Back to the shop",
  },
  thanks: {
    paid: "Thank you, your order is in", paidText: "We've received your payment. Sev will pack your order in a gift box and you'll get an email when it ships.",
    open: "Waiting for your payment", openText: "This page updates by itself once the payment comes through.",
    failed: "The payment didn't go through", failedText: "Nothing was charged. Your bag is still saved, so you can try again.",
    unknown: "We couldn't find this order", unknownText: "If you paid, you'll receive an email shortly. Otherwise you can start again from your bag.",
    order: "Order", tryAgain: "Back to checkout", home: "Back to the shop",
  },
  cat: {
    necklaces: {
      title: "Gold Plated Necklaces – Minimalist & Statement | Éclat by Sev",
      description: "Gold plated necklaces from small ateliers in Istanbul, curated in Utrecht: sunburst, lariat, tennis and evil eye styles from €50. Gift box and free shipping in the Netherlands.",
      lede: "The necklaces", h1: "Gold plated *necklaces*",
      intro: ["From a dainty disc chain you never take off to a sunburst or heart tennis necklace that carries the whole look. Every necklace is gold plated, comes from a small atelier in Istanbul and is chosen by Sev in Utrecht.", "Layer a fine chain with a lariat, or let one statement piece stand on its own with a white shirt or a black dress."],
    },
    rings: {
      title: "Gold Plated Rings – Stackable & Statement | Éclat by Sev",
      description: "Gold plated rings from small ateliers in Istanbul, curated in Utrecht: celestial star, crown wrap, pavé band and rainbow gemstone rings from €40. Gift box and free shipping in the Netherlands.",
      lede: "The rings", h1: "Gold plated *rings*",
      intro: ["A celestial star, a crown wrap, a pavé band and a row of rainbow gemstones: rings to wear on their own or stack together. Every ring is gold plated, comes from a small atelier in Istanbul and is chosen by Sev in Utrecht.", "Sizing details are on each Etsy listing, so check there before you order."],
    },
    earrings: {
      title: "Gold Plated Earrings – Huggies, Studs & Drops | Éclat by Sev",
      description: "Gold plated earrings from small ateliers in Istanbul, curated in Utrecht: huggie hoops, crystal and evil eye studs, sunburst and sculptural drops from €50. Gift box and free shipping in the Netherlands.",
      lede: "The earrings", h1: "Gold plated *earrings*",
      intro: ["Everyday huggies and crystal studs for the morning coffee run, sculptural drops and sunburst earrings for the evening. Every pair is gold plated, comes from a small atelier in Istanbul and is chosen by Sev in Utrecht.", "Start with a pair you can wear every day, then add one that makes an entrance."],
    },
  } as Record<Category, { title: string; description: string; lede: string; h1: string; intro: string[] }>,
};

export type Dict = typeof en;

const nl: Dict = {
  lang: "nl",
  base: "/nl",
  catSlug: { necklaces: "kettingen", rings: "ringen", earrings: "oorbellen" },
  catName: { necklaces: "Kettingen", rings: "Ringen", earrings: "Oorbellen" },
  catOne: { necklaces: "Ketting", rings: "Ring", earrings: "Oorbellen" },
  all: "Alle",
  notice: "Gratis verrassingscadeau bij elke bestelling · Gratis verzending in Nederland",
  nav: { main: "Hoofdmenu", story: "Ons verhaal", home: "Home", breadcrumb: "Kruimelpad", categories: "Categorieën" },
  switchLang: { label: "EN", hreflang: "en", aria: "View this page in English" },
  shopOnEtsy: "Shop op Etsy",
  meta: {
    title: "Éclat by Sev – Goud vergulde sieraden, geselecteerd in Utrecht",
    description: "Goud vergulde sieraden van kleine ateliers in Istanbul, geselecteerd in Nederland. Minimalistische en opvallende kettingen, ringen en oorbellen.",
  },
  hero: {
    lede: "Éclat — Frans voor schittering",
    title: "Goud dat de *eenvoudigste* look laat stralen",
    intro: "Minimalistische en opvallende sieraden van kleine ateliers in Istanbul, geselecteerd in Utrecht. Voor een koffie onderweg, een rit door de stad en alles daartussen.",
    cta: "Bekijk de collectie",
  },
  perks: { aria: "Waarom bij ons", items: ["Gratis verrassingscadeau", "Gratis verzending in NL", "Verpakt als cadeau"] },
  shop: {
    title: "De *sieraden*",
    intro: "Elk sieraad is goud verguld, met zorg behandeld en verpakt in een cadeaudoosje. Tik op een sieraad om het op Etsy te bestellen.",
    filter: "Filter op categorie",
    view: "Bekijk op Etsy",
    water: "Waterbestendig",
    byCat: "Shop per categorie:",
    and: "en",
    also: "Ook in de collectie:",
    seeAll: "Bekijk alles op Etsy",
  },
  night: { aria: "Citaat", quote: "Ook grijze dagen verdienen een beetje *glans*.", from: "— van onze Instagram, @eclatbysev" },
  story: {
    hey: "Hoi, ik ben Sev",
    title: "Een nieuw hoofdstuk, een *verfijnde* blik",
    paras: [
      "Éclat by Sev begon met een nieuw hoofdstuk in Nederland. Na meer dan tien jaar in de luxe mode in Türkiye wilde ik die ervaring en mijn oog voor selectie inzetten voor een collectie die gevormd is door mijn liefde voor verfijnde details en moeiteloze stijl.",
      "Het idee is eenvoudig: het juiste sieraad tilt zelfs de eenvoudigste look naar een hoger niveau, zonder dat er een speciale gelegenheid voor nodig is. Iets subtiels bij een wit overhemd, iets gedurfds bij een zwarte jurk, of dat ene sieraad waar je steeds weer naar grijpt.",
      "Onze goud vergulde sieraden vinden hun oorsprong in kleine ateliers in Istanbul en brengen minimalistische en opvallende stukken samen vanuit één visie.",
    ],
    sig: "Liefs, Sevcan",
    facts: [["Istanbul", "Kleine ateliers"], ["Utrecht", "Geselecteerd & verzonden"], ["Europa", "Verzending in heel Europa"]],
    photoAlt: "Sculpturale gouden oorhangers",
  },
  review: {
    aria: "Klantbeoordeling",
    stars: "5 van de 5 sterren",
    who: "Julia · Etsy-review, oktober 2026 (in het Engels)",
    more: "Lees de volledige review",
    replied: "Sev antwoordde:",
  },
  gift: {
    title: "Om te *geven*, of om zelf te houden",
    items: [
      ["Altijd in een cadeaudoosje", "Elke bestelling komt zorgvuldig verpakt in een cadeaudoosje, klaar om te geven of zelf open te maken."],
      ["Een kleine verrassing", "In elk pakket zit een gratis verrassingscadeau, een klein bedankje van Sev."],
      ["Met zorg verzonden", "Gratis verzending binnen Nederland en levering in heel Europa. Je rekent veilig af via Etsy."],
    ],
  },
  ig: { title: "Volg de *glans*", text: "Nieuwe sieraden, stylingideeën en een kijkje achter de schermen in Utrecht, als eerste op Instagram." },
  footer: {
    about: "Tijdloze en elegante goud vergulde sieraden voor elke dag. Utrecht, Nederland.",
    shop: "Shop", allEtsy: "Alles op Etsy", brand: "Merk", gifting: "Cadeaus", shipping: "Verzending & retour", terms: "Algemene voorwaarden", privacy: "Privacybeleid", follow: "Volgen",
    legal: "Bestellingen, betaling en retouren worden veilig afgehandeld door Etsy.",
    legalOpen: "Veilig betalen via Mollie: iDEAL, creditcard en Bancontact.",
  },
  cart: {
    add: "In winkeltas", added: "Toegevoegd", bag: "Je winkeltas", open: "Open winkeltas", close: "Sluit winkeltas",
    empty: "Je winkeltas is leeg.", keep: "Verder winkelen", remove: "Verwijder", qty: "Aantal",
    subtotal: "Subtotaal", shipping: "Verzending", shipNote: "Gratis in Nederland, €9,95 elders in de EU", total: "Totaal",
    checkout: "Afrekenen", preview: "Shopvoorbeeld: betalingen staan in testmodus.",
    orEtsy: "of bestel op Etsy", soldOut: "Uitverkocht",
  },
  checkout: {
    title: "Afrekenen", lede: "Bijna van jou",
    contact: "Contactgegevens", delivery: "Bezorgadres", summary: "Je bestelling",
    firstName: "Voornaam", lastName: "Achternaam", email: "E-mail", phone: "Telefoon (optioneel)",
    street: "Straat en huisnummer", postal: "Postcode", city: "Plaats", country: "Land",
    terms: "Ik ga akkoord met de {terms} en het herroepingsrecht van 14 dagen.", termsLink: "algemene voorwaarden",
    pay: "Verder naar betalen", paying: "Een moment…",
    methods: "iDEAL, creditcard, Bancontact en meer, veilig via Mollie.",
    errEmpty: "Je winkeltas is leeg.", errField: "Vul dit veld in.", errEmail: "Vul een geldig e-mailadres in.",
    errTerms: "Ga akkoord met de voorwaarden om verder te gaan.", errServer: "We konden de betaling niet starten. Probeer het zo nog eens.",
    errOff: "Betalen staat nog niet aan. Bestel voorlopig via Etsy.",
    errStock: "Sorry, {name} is net uitverkocht. We hebben het uit je winkeltas gehaald.",
    back: "Terug naar de winkel",
  },
  thanks: {
    paid: "Dankjewel, je bestelling is binnen", paidText: "We hebben je betaling ontvangen. Sev verpakt je bestelling in een cadeaudoosje en je krijgt een e-mail zodra hij verzonden is.",
    open: "We wachten op je betaling", openText: "Deze pagina werkt zichzelf bij zodra de betaling binnen is.",
    failed: "De betaling is niet gelukt", failedText: "Er is niets afgeschreven. Je winkeltas is bewaard, dus je kunt het opnieuw proberen.",
    unknown: "We konden deze bestelling niet vinden", unknownText: "Heb je betaald, dan krijg je zo een e-mail. Anders kun je opnieuw beginnen vanuit je winkeltas.",
    order: "Bestelling", tryAgain: "Terug naar afrekenen", home: "Terug naar de winkel",
  },
  cat: {
    necklaces: {
      title: "Goud vergulde kettingen – minimalistisch & opvallend | Éclat by Sev",
      description: "Goud vergulde kettingen van kleine ateliers in Istanbul, geselecteerd in Utrecht: sunburst-, lariat-, tennis- en boze-oog-kettingen vanaf €50. Cadeaudoosje en gratis verzending in Nederland.",
      lede: "De kettingen", h1: "Goud vergulde *kettingen*",
      intro: ["Van een fijne ketting die je nooit afdoet tot een sunburst- of hartjes-tennisketting die de hele look draagt. Elke ketting is goud verguld, komt uit een klein atelier in Istanbul en is uitgekozen door Sev in Utrecht.", "Combineer een fijne schakelketting met een lariat, of laat één opvallend stuk alleen spreken bij een wit overhemd of een zwarte jurk."],
    },
    rings: {
      title: "Goud vergulde ringen – stapelbaar & opvallend | Éclat by Sev",
      description: "Goud vergulde ringen van kleine ateliers in Istanbul, geselecteerd in Utrecht: ster-, kroon-, pavé- en regenboogedelsteenringen vanaf €40. Cadeaudoosje en gratis verzending in Nederland.",
      lede: "De ringen", h1: "Goud vergulde *ringen*",
      intro: ["Een ster, een kroonring, een pavé-band en een rij regenboogkleurige edelstenen: ringen om los te dragen of te stapelen. Elke ring is goud verguld, komt uit een klein atelier in Istanbul en is uitgekozen door Sev in Utrecht.", "De maatinformatie staat bij elk Etsy-artikel, dus kijk daar even voordat je bestelt."],
    },
    earrings: {
      title: "Goud vergulde oorbellen – huggies, oorknopjes & oorhangers | Éclat by Sev",
      description: "Goud vergulde oorbellen van kleine ateliers in Istanbul, geselecteerd in Utrecht: huggie-oorringen, kristallen en boze-oog-oorknopjes, sunburst- en sculpturale oorhangers vanaf €50. Cadeaudoosje en gratis verzending in Nederland.",
      lede: "De oorbellen", h1: "Goud vergulde *oorbellen*",
      intro: ["Huggies en kristallen oorknopjes voor elke dag, sculpturale oorhangers en sunburst-oorbellen voor de avond. Elk paar is goud verguld, komt uit een klein atelier in Istanbul en is uitgekozen door Sev in Utrecht.", "Begin met een paar dat je elke dag draagt en voeg er dan één toe dat opvalt."],
    },
  },
};

export const dicts: Record<Lang, Dict> = { en, nl };

// The review stays in English on both languages, as on the live site.
export const REVIEW = {
  quote: "“The necklace is absolutely beautiful, with delicate details and good quality. The packaging is elegant and thoughtfully prepared.”",
  full: "“As one of the very first customers of Éclat by Sev, I'm so happy I placed my order! The necklace is absolutely beautiful, with delicate details and good quality. The packaging is elegant and thoughtfully prepared, making the whole unboxing experience feel extra special. The seller is incredibly friendly, kind and attentive, which made shopping from a new boutique feel personal and reassuring. Such a wonderful experience, I'm delighted with my purchase and would happily shop here again 😊 Thank you so much for the lovely surprise gift included in my package! Such a thoughtful touch 🤍”",
  reply: "Thank you so much for your lovely words! I'm so happy to hear that you love your necklace and that the packaging made your experience even more special. I hope your necklace brings a little sparkle to your everyday moments! ✨",
};

export const SITE = "https://eclatbysev.com";
export const catHref = (d: Dict, c: Category) => `${d.base}/${d.catSlug[c]}/`;
export const homeHref = (d: Dict) => `${d.base}/`;
