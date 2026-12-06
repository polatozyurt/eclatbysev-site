export type Category = "necklaces" | "rings" | "earrings";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  price: number;
  etsyId: string;
  alt: { en: string; nl: string };
  waterResistant?: boolean;
};

export const ETSY_SHOP = "https://www.etsy.com/shop/EclatbySev";
export const INSTAGRAM = "https://www.instagram.com/eclatbysev/";
export const etsyListing = (p: Product) => `https://www.etsy.com/listing/${p.etsyId}`;

// Shop order, as on the live site.
export const products: Product[] = [
  { slug: "sunburst-necklace", name: "Sunburst Necklace", category: "necklaces", price: 55, etsyId: "4619230309", alt: { en: "Sunburst necklace with crystal rays", nl: "Sunburst-ketting met kristallen stralen" } },
  { slug: "chunky-huggies", name: "Crystal Chunky Hoops", category: "earrings", price: 65, etsyId: "4618887277", alt: { en: "Chunky gold huggie hoops with crystals", nl: "Grove gouden huggie-oorringen met kristallen" } },
  { slug: "celestial-ring", name: "Celestial Star Ring", category: "rings", price: 45, etsyId: "4630028773", alt: { en: "Gold ring with blue gemstone and star", nl: "Gouden ring met blauwe edelsteen en ster" } },
  { slug: "flower-lariat", name: "Flower Lariat Necklace", category: "necklaces", price: 55, etsyId: "4588078789", alt: { en: "Gold Y-chain lariat necklace with flower", nl: "Gouden Y-lariatketting met bloem" } },
  { slug: "crown-ring", name: "Crown Wrap Ring", category: "rings", price: 45, etsyId: "4632069242", alt: { en: "Open wrap gold ring in a crown style", nl: "Open gouden kroonring" } },
  { slug: "sunburst-earrings", name: "Sunburst Earrings", category: "earrings", price: 55, etsyId: "4618768981", alt: { en: "Sculptural sunburst earrings", nl: "Sculpturale sunburst-oorbellen" } },
  { slug: "heart-tennis", name: "Heart Tennis Necklace", category: "necklaces", price: 70, etsyId: "4614883924", alt: { en: "Heart-shaped stone tennis necklace", nl: "Tennisketting met hartvormige stenen" } },
  { slug: "pave-ring", name: "Pavé Open Band Ring", category: "rings", price: 45, etsyId: "4630119237", alt: { en: "Chunky open band ring with pavé crystals", nl: "Brede open ring met pavé-kristallen" } },
  { slug: "drop-earrings", name: "Sculptural Drop Earrings", category: "earrings", price: 65, etsyId: "4618517617", alt: { en: "Sculptural gold drop earrings", nl: "Sculpturale gouden oorhangers" } },
  { slug: "baguette-necklace", name: "Baguette Crystal Necklace", category: "necklaces", price: 70, etsyId: "4591920470", alt: { en: "Necklace with baguette crystals", nl: "Ketting met baguette-kristallen" } },
  { slug: "evil-eye-studs", name: "Evil Eye Studs", category: "earrings", price: 55, etsyId: "4618688895", alt: { en: "Evil eye sunburst stud earrings", nl: "Boze-oog-oorknopjes in sunburst-vorm" } },
  { slug: "rainbow-ring", name: "Rainbow Gemstone Ring", category: "rings", price: 40, etsyId: "4630084305", alt: { en: "Stackable gold ring with multicolour gemstones", nl: "Stapelbare gouden ring met veelkleurige edelstenen" } },
  { slug: "disc-chain", name: "Disc Chain Necklace", category: "necklaces", price: 50, etsyId: "4589787835", alt: { en: "Dainty gold disc chain", nl: "Fijne gouden ketting met muntjes" }, waterResistant: true },
  { slug: "crystal-studs", name: "Crystal Stud Earrings", category: "earrings", price: 50, etsyId: "4618438083", alt: { en: "Gold plated crystal stud earrings", nl: "Goud vergulde kristallen oorknopjes" } },
  { slug: "evil-eye-necklace", name: "Evil Eye Necklace", category: "necklaces", price: 55, etsyId: "4589887629", alt: { en: "Gold evil eye pendant with CZ accents", nl: "Gouden boze-oog-hanger met zirkonia" } },
  { slug: "cz-huggies", name: "Everyday CZ Huggies", category: "earrings", price: 50, etsyId: "4618471383", alt: { en: "Gold huggie hoops with cubic zirconia", nl: "Gouden huggie-oorringen met zirkonia" }, waterResistant: true },
  { slug: "tassel-necklace", name: "Geometric Tassel Necklace", category: "necklaces", price: 55, etsyId: "4589047667", alt: { en: "Geometric tassel pendant necklace", nl: "Ketting met geometrische kwasthanger" } },
  { slug: "geometric-necklace", name: "Geometric Pendant Necklace", category: "necklaces", price: 55, etsyId: "4589986374", alt: { en: "Geometric gold pendant necklace", nl: "Gouden ketting met geometrische hanger" } },
];

export const categories: Category[] = ["necklaces", "rings", "earrings"];
