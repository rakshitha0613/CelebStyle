export type CelebrityRecord = {
  id: string;
  name: string;
  industry: string;
  bio: string;
  profileImage: string;
  bannerImage: string;
  styleTags: string[];
};

export type OutfitRecord = {
  id: string;
  celebrityId: string;
  movieName: string;
  occasion: string;
  category: string;
  colorPalette: string;
  price: number;
  imageUrl: string;
  description: string;
  year?: string;
  characterName?: string;
  manufacturerIds?: string[];
};
import celebritySeed from "./celebs-seed.json" with { type: "json" };

type SeedCelebrity = {
  id: string;
  name: string;
  industry: string;
  bio: string;
  profileImage: string;
  bannerImage: string;
  styleTags: string[];
};

const NO_IMAGE_MARKER = "No_image_available.svg";
const wikiScreenshot = (name: string) =>
  `https://image.thum.io/get/width/1200/noanimate/https://en.wikipedia.org/wiki/${encodeURIComponent(name.replace(/\s+/g, "_"))}`;
const normalizeImage = (imageUrl: string, name: string) =>
  imageUrl.includes(NO_IMAGE_MARKER) ? wikiScreenshot(name) : imageUrl;

export const celebrityRecords: CelebrityRecord[] = (celebritySeed.records as SeedCelebrity[]).map((entry) => ({
  id: entry.id,
  name: entry.name,
  industry: entry.industry,
  bio: entry.bio,
  profileImage: normalizeImage(entry.profileImage, entry.name),
  bannerImage: normalizeImage(entry.bannerImage, entry.name),
  styleTags: entry.styleTags
}));

const celebrityById = new Map(celebrityRecords.map((entry) => [entry.id, entry]));
const outfitImage = (celebrityId: string) => celebrityById.get(celebrityId)?.profileImage || "";

export const outfitRecords: OutfitRecord[] = [
  {
    id: "look-shah-rukh-khan-red-carpet",
    celebrityId: "shah-rukh-khan",
    movieName: "Award Night Edit",
    occasion: "Party",
    category: "Bandhgala",
    colorPalette: "Black, charcoal, silver",
    price: 28999,
    imageUrl: outfitImage("shah-rukh-khan"),
    description: "Signature polished eveningwear inspired by iconic award-season appearances.",
    manufacturerIds: ["mfr-tarun-tahiliani"]
  },
  {
    id: "look-deepika-padukone-wedding",
    celebrityId: "deepika-padukone",
    movieName: "Wedding Edit",
    occasion: "Wedding",
    category: "Saree",
    colorPalette: "Gold, crimson, ivory",
    price: 32999,
    imageUrl: outfitImage("deepika-padukone"),
    description: "Grand drape styling with premium embellishment for bridal and festive functions.",
    manufacturerIds: ["mfr-sabyasachi"]
  },
  {
    id: "look-priyanka-chopra-party",
    celebrityId: "priyanka-chopra",
    movieName: "Global Gala Edit",
    occasion: "Party",
    category: "Gown",
    colorPalette: "Champagne, nude, gold",
    price: 35999,
    imageUrl: outfitImage("priyanka-chopra"),
    description: "High-glamour replica gown built for evening events and destination celebrations.",
    manufacturerIds: ["mfr-manish-malhotra", "mfr-tarun-tahiliani"]
  },
  {
    id: "look-allu-arjun-festive",
    celebrityId: "allu-arjun",
    movieName: "Festive Hero Edit",
    occasion: "Festival",
    category: "Kurta Set",
    colorPalette: "Ivory, beige, maroon",
    price: 16999,
    imageUrl: outfitImage("allu-arjun"),
    description: "Contemporary festive set inspired by celebratory public appearances.",
    manufacturerIds: ["mfr-south-silk"]
  },
  {
    id: "look-prabhas-party",
    celebrityId: "prabhas",
    movieName: "Premiere Edit",
    occasion: "Party",
    category: "Blazer",
    colorPalette: "Navy, black, white",
    price: 22499,
    imageUrl: outfitImage("prabhas"),
    description: "Structured blazer ensemble for premium social and launch events.",
    manufacturerIds: ["mfr-tarun-tahiliani"]
  },
  {
    id: "look-rajinikanth-classic",
    celebrityId: "rajinikanth",
    movieName: "Classic Star Edit",
    occasion: "Festival",
    category: "Shirt + Veshti",
    colorPalette: "White, cream, gold",
    price: 14999,
    imageUrl: outfitImage("rajinikanth"),
    description: "Timeless South-style traditional set with clean tailoring and comfort finish.",
    manufacturerIds: ["mfr-south-silk"]
  },
  {
    id: "look-dulquer-salmaan-formal",
    celebrityId: "dulquer-salmaan",
    movieName: "Urban Formal Edit",
    occasion: "Party",
    category: "Suit",
    colorPalette: "Slate, charcoal, white",
    price: 26999,
    imageUrl: outfitImage("dulquer-salmaan"),
    description: "Modern soft-structured suit replica for polished city events.",
    manufacturerIds: ["mfr-tarun-tahiliani"]
  },
  {
    id: "look-yash-festival",
    celebrityId: "yash",
    movieName: "Mass Festive Edit",
    occasion: "Festival",
    category: "Sherwani",
    colorPalette: "Black, bronze, tan",
    price: 27999,
    imageUrl: outfitImage("yash"),
    description: "Statement festive sherwani inspired by high-profile celebratory appearances.",
    manufacturerIds: ["mfr-rohit-bal"]
  },
  {
    id: "look-khesari-lal-yadav-wedding",
    celebrityId: "khesari-lal-yadav",
    movieName: "Wedding Stage Edit",
    occasion: "Wedding",
    category: "Kurta",
    colorPalette: "Royal blue, white, silver",
    price: 12999,
    imageUrl: outfitImage("khesari-lal-yadav"),
    description: "Bhojpuri-inspired wedding look with bright stage-ready detailing.",
    manufacturerIds: ["mfr-south-silk"]
  },
  {
    id: "look-anubhav-mohanty-festival",
    celebrityId: "anubhav-mohanty",
    movieName: "Odia Festive Edit",
    occasion: "Festival",
    category: "Nehru Jacket Set",
    colorPalette: "Olive, cream, rust",
    price: 13999,
    imageUrl: outfitImage("anubhav-mohanty"),
    description: "Heritage-inspired festive set suitable for regional celebrations and gatherings.",
    manufacturerIds: ["mfr-south-silk"]
  },
  {
    id: "look-zendaya-red-carpet",
    celebrityId: "zendaya",
    movieName: "Red Carpet Edit",
    occasion: "Party",
    category: "Evening Dress",
    colorPalette: "Black, silver, chrome",
    price: 41999,
    imageUrl: outfitImage("zendaya"),
    description: "International red-carpet silhouette replica with precision evening tailoring.",
    manufacturerIds: ["mfr-manish-malhotra"]
  },
  {
    id: "look-tom-cruise-formal",
    celebrityId: "tom-cruise",
    movieName: "Premiere Formal Edit",
    occasion: "Party",
    category: "Tuxedo",
    colorPalette: "Black, white, satin",
    price: 38999,
    imageUrl: outfitImage("tom-cruise"),
    description: "Classic tuxedo replica inspired by global film premiere styling.",
    manufacturerIds: ["mfr-tarun-tahiliani"]
  },
  // ── Bollywood expanded ──────────────────────────────────────────────────────
  {
    id: "look-ranveer-singh-wedding",
    celebrityId: "ranveer-singh",
    movieName: "Wedding Baraat Edit",
    occasion: "Wedding",
    category: "Sherwani",
    colorPalette: "Ivory, gold, maroon",
    price: 34999,
    imageUrl: outfitImage("ranveer-singh"),
    description: "Extravagant baraat sherwani inspired by Ranveer's iconic wedding looks.",
    manufacturerIds: ["mfr-manish-malhotra"],
    characterName: "",
    year: "2024"
  },
  {
    id: "look-ranveer-singh-festival",
    celebrityId: "ranveer-singh",
    movieName: "Diwali Festive Edit",
    occasion: "Festival",
    category: "Kurta Set",
    colorPalette: "Saffron, emerald, gold",
    price: 18999,
    imageUrl: outfitImage("ranveer-singh"),
    description: "Bold festive kurta set inspired by Ranveer's vibrant Diwali appearances.",
    manufacturerIds: ["mfr-rohit-bal"],
    year: "2024"
  },
  {
    id: "look-hrithik-roshan-casual",
    celebrityId: "hrithik-roshan",
    movieName: "Airport Casual Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "White, beige, tan",
    price: 12499,
    imageUrl: outfitImage("hrithik-roshan"),
    description: "Effortlessly stylish airport look inspired by Hrithik's casual appearances.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  {
    id: "look-hrithik-roshan-award",
    celebrityId: "hrithik-roshan",
    movieName: "Filmfare Award Edit",
    occasion: "Award",
    category: "Suit",
    colorPalette: "Midnight blue, silver",
    price: 29999,
    imageUrl: outfitImage("hrithik-roshan"),
    description: "Sharp award-night suit inspired by Hrithik's Filmfare appearances.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2023"
  },
  {
    id: "look-alia-bhatt-wedding",
    celebrityId: "alia-bhatt",
    movieName: "Bridal Edit",
    occasion: "Wedding",
    category: "Lehenga",
    colorPalette: "Ivory, blush, gold",
    price: 44999,
    imageUrl: outfitImage("alia-bhatt"),
    description: "Dreamy bridal lehenga inspired by Alia's iconic wedding look.",
    manufacturerIds: ["mfr-sabyasachi"],
    year: "2022"
  },
  {
    id: "look-alia-bhatt-casual",
    celebrityId: "alia-bhatt",
    movieName: "Street Style Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Pastel pink, white",
    price: 8999,
    imageUrl: outfitImage("alia-bhatt"),
    description: "Chic street-style look inspired by Alia's everyday fashion.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2024"
  },
  {
    id: "look-katrina-kaif-festival",
    celebrityId: "katrina-kaif",
    movieName: "Navratri Edit",
    occasion: "Festival",
    category: "Lehenga",
    colorPalette: "Red, gold, orange",
    price: 22999,
    imageUrl: outfitImage("katrina-kaif"),
    description: "Vibrant chaniya choli inspired by Katrina's Navratri celebrations.",
    manufacturerIds: ["mfr-ritu-kumar"],
    year: "2023"
  },
  {
    id: "look-katrina-kaif-award",
    celebrityId: "katrina-kaif",
    movieName: "IIFA Award Edit",
    occasion: "Award",
    category: "Gown",
    colorPalette: "Emerald, silver",
    price: 36999,
    imageUrl: outfitImage("katrina-kaif"),
    description: "Stunning emerald gown inspired by Katrina's IIFA red carpet moment.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2023"
  },
  {
    id: "look-akshay-kumar-casual",
    celebrityId: "akshay-kumar",
    movieName: "Fitness Casual Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Navy, white",
    price: 7999,
    imageUrl: outfitImage("akshay-kumar"),
    description: "Sporty casual look inspired by Akshay's fitness-forward street style.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  {
    id: "look-akshay-kumar-festival",
    celebrityId: "akshay-kumar",
    movieName: "Diwali Puja Edit",
    occasion: "Festival",
    category: "Kurta Set",
    colorPalette: "White, gold",
    price: 14999,
    imageUrl: outfitImage("akshay-kumar"),
    description: "Classic white kurta set inspired by Akshay's festive puja appearances.",
    manufacturerIds: ["mfr-rohit-bal"],
    year: "2023"
  },
  {
    id: "look-salman-khan-casual",
    celebrityId: "salman-khan",
    movieName: "Being Human Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Black, white",
    price: 9999,
    imageUrl: outfitImage("salman-khan"),
    description: "Signature casual look inspired by Salman's Being Human brand style.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  {
    id: "look-salman-khan-award",
    celebrityId: "salman-khan",
    movieName: "Dabangg Award Edit",
    occasion: "Award",
    category: "Bandhgala",
    colorPalette: "Black, gold",
    price: 27999,
    imageUrl: outfitImage("salman-khan"),
    description: "Dapper bandhgala inspired by Salman's award-night appearances.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2023"
  },
  {
    id: "look-aishwarya-rai-cannes",
    celebrityId: "aishwarya-rai",
    movieName: "Cannes Film Festival Edit",
    occasion: "Award",
    category: "Gown",
    colorPalette: "Purple, silver, lavender",
    price: 52999,
    imageUrl: outfitImage("aishwarya-rai"),
    description: "Iconic Cannes red carpet gown inspired by Aishwarya's legendary appearances.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2023"
  },
  {
    id: "look-aishwarya-rai-wedding",
    celebrityId: "aishwarya-rai",
    movieName: "Bridal Saree Edit",
    occasion: "Wedding",
    category: "Saree",
    colorPalette: "Red, gold, maroon",
    price: 38999,
    imageUrl: outfitImage("aishwarya-rai"),
    description: "Timeless bridal saree inspired by Aishwarya's iconic wedding look.",
    manufacturerIds: ["mfr-sabyasachi"],
    year: "2007"
  },
  {
    id: "look-kareena-kapoor-casual",
    celebrityId: "kareena-kapoor",
    movieName: "Airport Chic Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Beige, camel, white",
    price: 11999,
    imageUrl: outfitImage("kareena-kapoor"),
    description: "Effortlessly chic airport look inspired by Kareena's travel style.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  {
    id: "look-kareena-kapoor-festival",
    celebrityId: "kareena-kapoor",
    movieName: "Eid Festive Edit",
    occasion: "Festival",
    category: "Saree",
    colorPalette: "Mint, silver, white",
    price: 24999,
    imageUrl: outfitImage("kareena-kapoor"),
    description: "Elegant Eid saree inspired by Kareena's festive celebrations.",
    manufacturerIds: ["mfr-ritu-kumar"],
    year: "2023"
  },
  {
    id: "look-ranbir-kapoor-casual",
    celebrityId: "ranbir-kapoor",
    movieName: "Street Style Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Grey, black, white",
    price: 10999,
    imageUrl: outfitImage("ranbir-kapoor"),
    description: "Cool street-style look inspired by Ranbir's everyday fashion.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  {
    id: "look-ranbir-kapoor-premiere",
    celebrityId: "ranbir-kapoor",
    movieName: "Animal Premiere Edit",
    occasion: "Premiere",
    category: "Suit",
    colorPalette: "Black, charcoal",
    price: 31999,
    imageUrl: outfitImage("ranbir-kapoor"),
    description: "Sleek black suit inspired by Ranbir's Animal film premiere look.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    characterName: "Ranvijay",
    year: "2023"
  },
  {
    id: "look-anushka-sharma-wedding",
    celebrityId: "anushka-sharma",
    movieName: "Wedding Edit",
    occasion: "Wedding",
    category: "Lehenga",
    colorPalette: "Blush pink, gold",
    price: 39999,
    imageUrl: outfitImage("anushka-sharma"),
    description: "Romantic bridal lehenga inspired by Anushka's wedding look.",
    manufacturerIds: ["mfr-sabyasachi"],
    year: "2017"
  },
  {
    id: "look-varun-dhawan-casual",
    celebrityId: "varun-dhawan",
    movieName: "Casual Street Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Blue, white, denim",
    price: 8499,
    imageUrl: outfitImage("varun-dhawan"),
    description: "Trendy casual look inspired by Varun's street style.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  {
    id: "look-kiara-advani-award",
    celebrityId: "kiara-advani",
    movieName: "Filmfare Award Edit",
    occasion: "Award",
    category: "Gown",
    colorPalette: "White, silver, pearl",
    price: 33999,
    imageUrl: outfitImage("kiara-advani"),
    description: "Stunning white gown inspired by Kiara's Filmfare award appearance.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2023"
  },
  {
    id: "look-kiara-advani-wedding",
    celebrityId: "kiara-advani",
    movieName: "Bridal Edit",
    occasion: "Wedding",
    category: "Lehenga",
    colorPalette: "Ivory, gold, champagne",
    price: 47999,
    imageUrl: outfitImage("kiara-advani"),
    description: "Dreamy bridal lehenga inspired by Kiara's wedding look.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2023"
  },
  {
    id: "look-vicky-kaushal-casual",
    celebrityId: "vicky-kaushal",
    movieName: "Casual Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Olive, khaki, white",
    price: 9499,
    imageUrl: outfitImage("vicky-kaushal"),
    description: "Rugged casual look inspired by Vicky's everyday street style.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  {
    id: "look-kriti-sanon-festival",
    celebrityId: "kriti-sanon",
    movieName: "Navratri Edit",
    occasion: "Festival",
    category: "Lehenga",
    colorPalette: "Yellow, orange, gold",
    price: 19999,
    imageUrl: outfitImage("kriti-sanon"),
    description: "Vibrant festive lehenga inspired by Kriti's Navratri celebrations.",
    manufacturerIds: ["mfr-ritu-kumar"],
    year: "2023"
  },
  {
    id: "look-madhuri-dixit-award",
    celebrityId: "madhuri-dixit",
    movieName: "Filmfare Lifetime Edit",
    occasion: "Award",
    category: "Saree",
    colorPalette: "Royal blue, gold",
    price: 28999,
    imageUrl: outfitImage("madhuri-dixit"),
    description: "Elegant saree inspired by Madhuri's iconic award-night appearances.",
    manufacturerIds: ["mfr-ritu-kumar"],
    year: "2023"
  },
  {
    id: "look-kajol-casual",
    celebrityId: "kajol",
    movieName: "Casual Ethnic Edit",
    occasion: "Casual",
    category: "Kurta Set",
    colorPalette: "Teal, white, silver",
    price: 11499,
    imageUrl: outfitImage("kajol"),
    description: "Comfortable ethnic casual look inspired by Kajol's everyday style.",
    manufacturerIds: ["mfr-ritu-kumar"],
    year: "2024"
  },
  {
    id: "look-sonam-kapoor-cannes",
    celebrityId: "sonam-kapoor",
    movieName: "Cannes Edit",
    occasion: "Award",
    category: "Gown",
    colorPalette: "Fuchsia, pink, gold",
    price: 48999,
    imageUrl: outfitImage("sonam-kapoor"),
    description: "Showstopping Cannes gown inspired by Sonam's iconic red carpet moments.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2023"
  },
  {
    id: "look-shraddha-kapoor-casual",
    celebrityId: "shraddha-kapoor",
    movieName: "Casual Chic Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Pastel blue, white",
    price: 7999,
    imageUrl: outfitImage("shraddha-kapoor"),
    description: "Sweet casual look inspired by Shraddha's everyday fashion.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  },
  // ── Tollywood expanded ──────────────────────────────────────────────────────
  {
    id: "look-allu-arjun-pushpa",
    celebrityId: "allu-arjun",
    movieName: "Pushpa: The Rise",
    occasion: "Film",
    category: "Kurta Set",
    colorPalette: "Red, black, gold",
    price: 19999,
    imageUrl: outfitImage("allu-arjun"),
    description: "Iconic Pushpa look — the signature red-and-black kurta set worn by Allu Arjun.",
    manufacturerIds: ["mfr-south-silk"],
    characterName: "Pushpa Raj",
    year: "2021"
  },
  {
    id: "look-allu-arjun-award",
    celebrityId: "allu-arjun",
    movieName: "National Award Edit",
    occasion: "Award",
    category: "Suit",
    colorPalette: "Charcoal, white",
    price: 24999,
    imageUrl: outfitImage("allu-arjun"),
    description: "Elegant suit inspired by Allu Arjun's National Award ceremony look.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2023"
  },
  {
    id: "look-rashmika-mandanna-casual",
    celebrityId: "rashmika-mandanna",
    movieName: "Casual Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Pastel yellow, white",
    price: 8499,
    imageUrl: outfitImage("rashmika-mandanna"),
    description: "Cute casual look inspired by Rashmika's everyday fashion.",
    manufacturerIds: ["mfr-south-silk"],
    year: "2024"
  },
  {
    id: "look-rashmika-mandanna-festival",
    celebrityId: "rashmika-mandanna",
    movieName: "Sankranti Edit",
    occasion: "Festival",
    category: "Saree",
    colorPalette: "Green, gold, yellow",
    price: 17999,
    imageUrl: outfitImage("rashmika-mandanna"),
    description: "Traditional Sankranti saree inspired by Rashmika's festive looks.",
    manufacturerIds: ["mfr-south-silk"],
    year: "2024"
  },
  {
    id: "look-vijay-deverakonda-casual",
    celebrityId: "vijay-deverakonda",
    movieName: "Arjun Reddy Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Black, white, denim",
    price: 9999,
    imageUrl: outfitImage("vijay-deverakonda"),
    description: "Iconic casual look inspired by Vijay's Arjun Reddy character style.",
    manufacturerIds: ["mfr-south-silk"],
    characterName: "Arjun Reddy",
    year: "2017"
  },
  {
    id: "look-prabhas-baahubali",
    celebrityId: "prabhas",
    movieName: "Baahubali",
    occasion: "Film",
    category: "Kurta Set",
    colorPalette: "Gold, maroon, ivory",
    price: 32999,
    imageUrl: outfitImage("prabhas"),
    description: "Epic warrior-king costume inspired by Prabhas's iconic Baahubali look.",
    manufacturerIds: ["mfr-south-silk"],
    characterName: "Baahubali",
    year: "2015"
  },
  {
    id: "look-chiranjeevi-festival",
    celebrityId: "chiranjeevi",
    movieName: "Mega Star Festive Edit",
    occasion: "Festival",
    category: "Sherwani",
    colorPalette: "White, gold",
    price: 21999,
    imageUrl: outfitImage("chiranjeevi"),
    description: "Grand festive sherwani inspired by Chiranjeevi's celebratory appearances.",
    manufacturerIds: ["mfr-south-silk"],
    year: "2023"
  },
  {
    id: "look-anushka-shetty-saree",
    celebrityId: "anushka-shetty",
    movieName: "Baahubali Devasena Edit",
    occasion: "Film",
    category: "Saree",
    colorPalette: "Gold, maroon, ivory",
    price: 29999,
    imageUrl: outfitImage("anushka-shetty"),
    description: "Regal Devasena saree inspired by Anushka Shetty's iconic Baahubali look.",
    manufacturerIds: ["mfr-south-silk"],
    characterName: "Devasena",
    year: "2015"
  },
  {
    id: "look-tamannaah-bhatia-award",
    celebrityId: "tamannaah-bhatia",
    movieName: "Award Night Edit",
    occasion: "Award",
    category: "Gown",
    colorPalette: "Rose gold, champagne",
    price: 31999,
    imageUrl: outfitImage("tamannaah-bhatia"),
    description: "Glamorous award-night gown inspired by Tamannaah's red carpet looks.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2023"
  },
  // ── Kollywood expanded ──────────────────────────────────────────────────────
  {
    id: "look-rajinikanth-kabali",
    celebrityId: "rajinikanth",
    movieName: "Kabali",
    occasion: "Film",
    category: "Suit",
    colorPalette: "Black, white, gold",
    price: 24999,
    imageUrl: outfitImage("rajinikanth"),
    description: "Iconic Kabali suit — the signature black suit with gold chain worn by Rajinikanth.",
    manufacturerIds: ["mfr-south-silk"],
    characterName: "Kabali",
    year: "2016"
  },
  {
    id: "look-nayanthara-casual",
    celebrityId: "nayanthara",
    movieName: "Casual Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "White, beige",
    price: 9999,
    imageUrl: outfitImage("nayanthara"),
    description: "Elegant casual look inspired by Nayanthara's everyday fashion.",
    manufacturerIds: ["mfr-south-silk"],
    year: "2024"
  },
  {
    id: "look-nayanthara-wedding",
    celebrityId: "nayanthara",
    movieName: "Wedding Edit",
    occasion: "Wedding",
    category: "Saree",
    colorPalette: "Red, gold",
    price: 34999,
    imageUrl: outfitImage("nayanthara"),
    description: "Stunning bridal saree inspired by Nayanthara's iconic wedding look.",
    manufacturerIds: ["mfr-south-silk"],
    year: "2022"
  },
  {
    id: "look-vikram-film",
    celebrityId: "vikram",
    movieName: "Vikram Film Edit",
    occasion: "Film",
    category: "Western",
    colorPalette: "Black, grey",
    price: 18999,
    imageUrl: outfitImage("vikram"),
    description: "Action-hero look inspired by Vikram's iconic film appearances.",
    manufacturerIds: ["mfr-south-silk"],
    year: "2022"
  },
  // ── Hollywood expanded ──────────────────────────────────────────────────────
  {
    id: "look-zendaya-casual",
    celebrityId: "zendaya",
    movieName: "Street Style Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Neutral, beige, white",
    price: 15999,
    imageUrl: outfitImage("zendaya"),
    description: "Effortlessly cool street-style look inspired by Zendaya's everyday fashion.",
    manufacturerIds: ["mfr-manish-malhotra"],
    year: "2024"
  },
  {
    id: "look-zendaya-premiere",
    celebrityId: "zendaya",
    movieName: "Dune Premiere Edit",
    occasion: "Premiere",
    category: "Gown",
    colorPalette: "Sand, gold, bronze",
    price: 44999,
    imageUrl: outfitImage("zendaya"),
    description: "Stunning premiere gown inspired by Zendaya's Dune film premiere look.",
    manufacturerIds: ["mfr-manish-malhotra"],
    characterName: "Chani",
    year: "2021"
  },
  {
    id: "look-tom-cruise-casual",
    celebrityId: "tom-cruise",
    movieName: "Mission Casual Edit",
    occasion: "Casual",
    category: "Western",
    colorPalette: "Navy, white",
    price: 12999,
    imageUrl: outfitImage("tom-cruise"),
    description: "Classic casual look inspired by Tom Cruise's off-duty style.",
    manufacturerIds: ["mfr-tarun-tahiliani"],
    year: "2024"
  }
];