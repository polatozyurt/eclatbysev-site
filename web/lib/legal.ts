import type { Lang } from "./i18n";

// Legal pages. `{mail}` becomes a mailto link. Wording follows how the shop
// actually works (Mollie payments, EU shipping, 14-day withdrawal).
// Have these checked by a lawyer / the accountant before the shop opens.

export type Block = { h: string; p?: string[]; ul?: string[]; after?: string[] };
export type LegalDoc = { slug: string; eyebrow: string; title: string; description: string; intro: string; blocks: Block[] };
export type LegalKey = "shipping" | "privacy" | "terms";

export const legalKeys: LegalKey[] = ["shipping", "privacy", "terms"];
export const LEGAL_MAIL = "info@eclatbysev.com";

export const legalSlug: Record<Lang, Record<LegalKey, string>> = {
  en: { shipping: "shipping-returns", privacy: "privacy", terms: "terms" },
  nl: { shipping: "verzending-retour", privacy: "privacy", terms: "voorwaarden" },
};

export const legalHref = (lang: Lang, k: LegalKey) => `${lang === "en" ? "" : "/nl"}/${legalSlug[lang][k]}/`;

const en: Record<LegalKey, LegalDoc> = {
  shipping: {
    slug: "shipping-returns", eyebrow: "Delivery", title: "Shipping & returns",
    description: "Delivery times, shipping costs and the 14-day right of withdrawal at Éclat by Sev.",
    intro: "Every piece is checked and packed in a gift box by hand in Utrecht. Here is how delivery and returns work.",
    blocks: [
      { h: "Processing time", p: ["Most orders are packed within 3–5 business days. During launches and holidays it can take a little longer. We'll always keep you informed."] },
      { h: "Shipping", p: ["We ship within the Netherlands and to Belgium, Germany, France, Luxembourg, Austria, Denmark, Spain, Italy, Portugal, Ireland, Sweden, Finland, Poland, Czechia and Greece."],
        ul: ["Netherlands: free shipping", "Other countries in the list above: €9.95 flat rate", "You get an email when your order ships, with tracking where available"],
        after: ["Delivery times are estimates and depend on the carrier and your location."] },
      { h: "Right of withdrawal and returns", p: ["You can change your mind. Tell us within 14 days after you receive your order that you want to return it, and send it back within 14 days after that. Email {mail} with your order number to let us know."],
        ul: ["Return the item unworn and unused, in its original packaging", "You pay the cost of sending it back", "We are not responsible for returns that get lost, so please use a tracked service"] },
      { h: "Refunds", p: ["Once we have received and checked your return we refund the item price, and the standard shipping you paid, to the payment method you used. This happens within 14 days of us receiving the return, and often sooner."] },
      { h: "Damaged or incorrect items", p: ["If your order arrives damaged, faulty or not what you ordered, email {mail} as soon as possible with your order number and clear photos of the item and the packaging. We'll make it right at no cost to you."] },
      { h: "Questions", p: ["Anything unclear about your order? Email us at {mail}."] },
    ],
  },
  privacy: {
    slug: "privacy", eyebrow: "Legal", title: "Privacy policy",
    description: "How Éclat by Sev collects, uses and protects your personal data.",
    intro: "This policy explains what personal data we collect when you visit the site, place an order or contact us, and what we do with it.",
    blocks: [
      { h: "Who we are", p: ["Éclat by Sev is a jewellery label based in Utrecht, the Netherlands. For questions about this policy or your data, email {mail}."] },
      { h: "What we collect", ul: ["Name, email address and phone number (optional)", "Delivery address", "Order and payment status (we never see or store your card details)", "Messages you send us", "If you create an account: your email, name, password (stored only as a salted hash) and saved addresses", "If you join the newsletter: your email address, language, the moment you gave consent and the discount code we sent you"],
        after: ["We may also see basic technical data such as browser type and device when you visit the site."] },
      { h: "Why we use it", ul: ["To process, pack and ship your order", "To email you about your order", "To answer your questions", "To meet legal and accounting obligations", "To keep your account and saved addresses, so checkout is faster", "To send you the newsletter and your welcome discount code, only after you confirmed your email address"],
        after: ["Legal basis: performing our contract with you, legal obligations, our legitimate interest in running the shop securely, and, for the newsletter, your consent. You can withdraw consent at any time with the unsubscribe link in every email. Accounts can be deleted from the account page."] },
      { h: "Who we share it with", p: ["Only with the services we need to run the shop, which process data on our behalf:"],
        ul: ["Mollie, to take payments", "Our shipping carrier, to deliver your order", "Resend, to send order, account and newsletter emails", "Cloudflare and Neon, to host the website and its database"],
        after: ["We don't sell your data. Some of these providers may process data outside the EU under standard EU safeguards."] },
      { h: "Cookies", p: ["The site only stores what it needs to work in your browser, such as the contents of your bag, and, if you log in, a login cookie. The newsletter pop-up remembers in your browser that it has been shown. We don't use advertising cookies."] },
      { h: "How long we keep it", p: ["Order data is kept for 7 years because Dutch tax law requires it. Messages are kept for as long as needed to help you, then deleted. Account data is kept until you delete your account. Newsletter data is kept until you unsubscribe (we then keep only the minimum needed to honour your choice and the one-time code)."] },
      { h: "Your rights", p: ["You can ask to see, correct, delete or restrict the use of your data, to object to its use, and to receive a copy of it. Email {mail} and we'll reply within a month. You can also complain to the Dutch Data Protection Authority (Autoriteit Persoonsgegevens)."] },
    ],
  },
  terms: {
    slug: "terms", eyebrow: "Legal", title: "Terms & conditions",
    description: "The terms that apply to purchases from Éclat by Sev.",
    intro: "These terms apply to every order you place on this website.",
    blocks: [
      { h: "1. Who we are", p: ["Éclat by Sev, Utrecht, the Netherlands. Email: {mail}."] },
      { h: "2. Products", p: ["We show our products as accurately as we can, but colour and finish can vary slightly with your screen and with handmade production. Products are available while stock lasts."] },
      { h: "3. Prices", p: ["Prices are in euros and include VAT where applicable. The price you pay is the one shown when you place your order. Shipping costs are shown at checkout before you pay."] },
      { h: "4. Your order", p: ["Your order is confirmed once your payment has gone through and you receive our confirmation email. If a product turns out to be unavailable or a price was shown wrongly, we'll tell you and refund you in full."] },
      { h: "5. Payment", p: ["You pay in full at checkout through Mollie, using iDEAL, card, Bancontact or another method offered there."] },
      { h: "6. Delivery", p: ["We deliver to the countries listed on our {shipping} page. Delivery times are estimates, not guarantees."] },
      { h: "7. Right of withdrawal", p: ["You have 14 days to withdraw from your purchase without giving a reason, as described on our {shipping} page. Return the item unworn, in its original packaging."] },
      { h: "8. Faulty items", p: ["If an item is faulty or not as described, contact us and we'll repair, replace or refund it, in line with your statutory rights."] },
      { h: "9. Intellectual property", p: ["All text, photos, logos and designs on this site belong to Éclat by Sev. Please don't copy or reuse them without written permission."] },
      { h: "10. Liability", p: ["We are liable for damage as far as the law allows. Nothing in these terms limits your statutory consumer rights."] },
      { h: "11. Governing law", p: ["Dutch law applies. If you live in another EU country you keep the consumer protection of your own country. Complaints can also be submitted through the EU online dispute platform."] },
    ],
  },
};

const nl: Record<LegalKey, LegalDoc> = {
  shipping: {
    slug: "verzending-retour", eyebrow: "Bezorging", title: "Verzending & retour",
    description: "Levertijd, verzendkosten en het herroepingsrecht van 14 dagen bij Éclat by Sev.",
    intro: "Elk sieraad wordt in Utrecht met de hand gecontroleerd en in een cadeaudoosje verpakt. Zo werken bezorging en retour.",
    blocks: [
      { h: "Verwerkingstijd", p: ["De meeste bestellingen zijn binnen 3–5 werkdagen ingepakt. Tijdens lanceringen en feestdagen kan het iets langer duren. We houden je altijd op de hoogte."] },
      { h: "Verzending", p: ["We verzenden binnen Nederland en naar België, Duitsland, Frankrijk, Luxemburg, Oostenrijk, Denemarken, Spanje, Italië, Portugal, Ierland, Zweden, Finland, Polen, Tsjechië en Griekenland."],
        ul: ["Nederland: gratis verzending", "Overige landen in de lijst: €9,95 vast tarief", "Je krijgt een e-mail zodra je bestelling onderweg is, met track & trace waar mogelijk"],
        after: ["Levertijden zijn schattingen en hangen af van de vervoerder en je locatie."] },
      { h: "Herroepingsrecht en retour", p: ["Je mag je bestelling zonder reden retourneren. Laat ons binnen 14 dagen na ontvangst weten dat je wilt retourneren en stuur het binnen 14 dagen daarna terug. Mail {mail} met je bestelnummer."],
        ul: ["Stuur het sieraad ongedragen en ongebruikt terug, in de originele verpakking", "De kosten van het terugsturen zijn voor jou", "Wij zijn niet verantwoordelijk voor zoekgeraakte retouren, gebruik dus een verzendmethode met track & trace"] },
      { h: "Terugbetaling", p: ["Zodra we je retour hebben ontvangen en gecontroleerd, betalen we de prijs van het sieraad en de betaalde standaardverzending terug via de betaalmethode die je gebruikte. Dat gebeurt binnen 14 dagen na ontvangst van de retour, vaak eerder."] },
      { h: "Beschadigd of verkeerd artikel", p: ["Is je bestelling beschadigd, defect of niet wat je bestelde? Mail dan zo snel mogelijk {mail} met je bestelnummer en duidelijke foto's van het sieraad en de verpakking. We lossen het kosteloos voor je op."] },
      { h: "Vragen", p: ["Is iets onduidelijk over je bestelling? Mail ons via {mail}."] },
    ],
  },
  privacy: {
    slug: "privacy", eyebrow: "Juridisch", title: "Privacybeleid",
    description: "Hoe Éclat by Sev je persoonsgegevens verzamelt, gebruikt en beschermt.",
    intro: "Dit beleid legt uit welke persoonsgegevens we verzamelen als je de site bezoekt, bestelt of contact opneemt, en wat we ermee doen.",
    blocks: [
      { h: "Wie we zijn", p: ["Éclat by Sev is een sieradenlabel uit Utrecht. Voor vragen over dit beleid of je gegevens mail je {mail}."] },
      { h: "Wat we verzamelen", ul: ["Naam, e-mailadres en telefoonnummer (optioneel)", "Bezorgadres", "Bestel- en betaalstatus (je kaartgegevens zien of bewaren we nooit)", "Berichten die je ons stuurt", "Als je een account maakt: je e-mailadres, naam, wachtwoord (alleen als gezouten hash opgeslagen) en opgeslagen adressen", "Als je je aanmeldt voor de nieuwsbrief: je e-mailadres, taal, het moment van toestemming en de kortingscode die we je stuurden"],
        after: ["Daarnaast kunnen we basale technische gegevens zien, zoals browsertype en apparaat, als je de site bezoekt."] },
      { h: "Waarom we het gebruiken", ul: ["Om je bestelling te verwerken, in te pakken en te verzenden", "Om je over je bestelling te mailen", "Om je vragen te beantwoorden", "Om aan wettelijke en boekhoudkundige verplichtingen te voldoen", "Om je account en opgeslagen adressen te bewaren, zodat afrekenen sneller gaat", "Om je de nieuwsbrief en je welkomstkorting te sturen, pas nadat je je e-mailadres hebt bevestigd"],
        after: ["Grondslag: de uitvoering van onze overeenkomst met jou, wettelijke verplichtingen, ons gerechtvaardigd belang om de winkel veilig te runnen en, voor de nieuwsbrief, jouw toestemming. Je kunt je toestemming altijd intrekken via de uitschrijflink in elke mail. Een account verwijder je zelf op de accountpagina."] },
      { h: "Met wie we het delen", p: ["Alleen met diensten die we nodig hebben om de winkel te runnen en die namens ons gegevens verwerken:"],
        ul: ["Mollie, voor betalingen", "Onze vervoerder, om je bestelling te bezorgen", "Resend, voor bestel-, account- en nieuwsbriefmails", "Cloudflare en Neon, voor het hosten van de website en database"],
        after: ["We verkopen je gegevens niet. Sommige van deze partijen verwerken gegevens mogelijk buiten de EU, met de gebruikelijke Europese waarborgen."] },
      { h: "Cookies", p: ["De site bewaart in je browser alleen wat nodig is om te werken, zoals de inhoud van je winkeltas en, als je inlogt, een inlogcookie. De nieuwsbriefpop-up onthoudt in je browser dat hij is getoond. We gebruiken geen advertentiecookies."] },
      { h: "Hoe lang we het bewaren", p: ["Bestelgegevens bewaren we 7 jaar, omdat de Nederlandse belastingwet dat verplicht. Berichten bewaren we zo lang als nodig is om je te helpen en verwijderen we daarna. Accountgegevens bewaren we tot je je account verwijdert. Nieuwsbriefgegevens bewaren we tot je je uitschrijft (daarna houden we alleen het minimum over om je keuze te respecteren en de eenmalige code)."] },
      { h: "Jouw rechten", p: ["Je kunt vragen om inzage, correctie, verwijdering of beperking van het gebruik van je gegevens, bezwaar maken en een kopie opvragen. Mail {mail}, we reageren binnen een maand. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens."] },
    ],
  },
  terms: {
    slug: "voorwaarden", eyebrow: "Juridisch", title: "Algemene voorwaarden",
    description: "De voorwaarden die gelden voor aankopen bij Éclat by Sev.",
    intro: "Deze voorwaarden gelden voor elke bestelling op deze website.",
    blocks: [
      { h: "1. Wie we zijn", p: ["Éclat by Sev, Utrecht, Nederland. E-mail: {mail}."] },
      { h: "2. Producten", p: ["We tonen onze producten zo nauwkeurig mogelijk, maar kleur en afwerking kunnen door je scherm en de handgemaakte productie licht afwijken. Producten zijn beschikbaar zolang de voorraad strekt."] },
      { h: "3. Prijzen", p: ["Prijzen zijn in euro's en inclusief btw waar van toepassing. Je betaalt de prijs die op het moment van bestellen wordt getoond. Verzendkosten zie je bij het afrekenen, voordat je betaalt."] },
      { h: "4. Je bestelling", p: ["Je bestelling is bevestigd zodra je betaling is gelukt en je onze bevestigingsmail ontvangt. Blijkt een product niet beschikbaar of is een prijs verkeerd getoond, dan laten we het weten en betalen we alles volledig terug."] },
      { h: "5. Betaling", p: ["Je betaalt het volledige bedrag bij het afrekenen via Mollie, met iDEAL, creditcard, Bancontact of een andere beschikbare methode."] },
      { h: "6. Bezorging", p: ["We bezorgen in de landen die op onze pagina {shipping} staan. Levertijden zijn schattingen, geen garanties."] },
      { h: "7. Herroepingsrecht", p: ["Je hebt 14 dagen om je aankoop zonder opgave van reden te herroepen, zoals beschreven op onze pagina {shipping}. Stuur het sieraad ongedragen terug in de originele verpakking."] },
      { h: "8. Gebreken", p: ["Is een artikel defect of niet zoals beschreven, neem dan contact op. We repareren, vervangen of betalen terug, conform je wettelijke rechten."] },
      { h: "9. Intellectueel eigendom", p: ["Alle teksten, foto's, logo's en ontwerpen op deze site zijn van Éclat by Sev. Kopieer of hergebruik ze niet zonder schriftelijke toestemming."] },
      { h: "10. Aansprakelijkheid", p: ["We zijn aansprakelijk voor schade voor zover de wet dat toestaat. Niets in deze voorwaarden beperkt je wettelijke consumentenrechten."] },
      { h: "11. Toepasselijk recht", p: ["Nederlands recht is van toepassing. Woon je in een ander EU-land, dan behoud je de consumentenbescherming van dat land. Klachten kun je ook indienen via het Europese onlineplatform voor geschillenbeslechting."] },
    ],
  },
};

export const legal: Record<Lang, Record<LegalKey, LegalDoc>> = { en, nl };
