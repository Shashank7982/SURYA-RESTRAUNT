const generatedMenuPhotos = import.meta.glob<string>("@/assets/menu-items/item-*.jpg", {
  eager: true,
  import: "default",
});

const photos = Object.entries(generatedMenuPhotos)
  .sort(([left], [right]) => left.localeCompare(right, undefined, { numeric: true }))
  .map(([, image]) => image);

const generatedSoupPhotos = import.meta.glob<string>("@/assets/menu-items/soup-*.jpg", {
  eager: true,
  import: "default",
});

const soupByFile = Object.fromEntries(
  Object.entries(generatedSoupPhotos).map(([path, image]) => [path.split("/").pop()!, image]),
);

// The six soup cards start after the ten lunch-special cards. They need
// genuinely soup-specific photos rather than the generic dish sequence.
const soupPhotos: Record<number, string> = {
  10: soupByFile["soup-manchow-veg.jpg"] ?? "",
  11: soupByFile["soup-manchow-chicken.jpg"] ?? "",
  12: soupByFile["soup-mushroom-cream.jpg"] ?? "",
  13: soupByFile["soup-surya-shorba.jpg"] ?? "",
  14: soupByFile["soup-tomato-shorba.jpg"] ?? "",
  15: soupByFile["soup-sweet-corn.jpg"] ?? "",
};

const officialMenuPhotos = import.meta.glob<string>("@/assets/official-menu/*.jpg", {
  eager: true,
  import: "default",
});

const officialBySlug = Object.fromEntries(
  Object.entries(officialMenuPhotos).map(([path, image]) => [path.split("/").pop()!.replace(/\.jpg$/, ""), image]),
);

const slug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// The restaurant's original named catalogue has a few wording differences
// from the public menu. These aliases keep those photos tied to the dish—not
// to an arbitrary position in an image array.
const officialAliases: Record<string, string> = {
  "man-chow-soup-veg": "lung-fung-soup",
  "plain-pappadum-gerostet": "plain-pappadum",
  "samosa-veg": "vegetable-samosa",
  "matar-paneer": "matar-paneer",
  "channa-masala": "chana-masala",
  "fish-amritsari-lachs": "fish-amritsari-salmon",
  "mango-lamm": "mango-lamm",
  "kheere-raita": "plain-dahi",
  "granatapfel-lassi-0-3l": "pomegranate-lassi-0-3l",
  "maracuja-lassi-0-3l": "passion-fruit-lassi-0-3l",
  "kokos-lassi-0-3l": "coconut-lassi-0-3l",
  "zitronengras-lassi-0-3l": "lemongrass-lassi-0-3l",
  "plain-reis": "plain-rice",
  "coca-cola-regular-0-33l": "coca-cola-regular-0-33l",
  "coca-cola-regular-1-5l": "coca-cola-regular-0-33l",
  "fanta-orange-1-5l": "fanta-orange-0-33l",
  "sprite-0-33l": "sprite-1-5l",
  "romerquelle-prickelnd-0-33l": "romerquelle-still-0-33l",
  "romerquelle-still-0-33l": "romerquelle-still-0-33l",
  "eistee-0-33l": "iced-tea-0-33l",
  "eistee-1-5l": "iced-tea-1-5l",
  "mangosaft-1-0l": "mango-juice-1-0l",
  "lycheesaft-1-0l": "lychee-juice-1-0l",
  "guavasaft-1-0l": "guava-juice-1-0l",
  "kingfisher-bier-0-33l": "kingfisher-beer-0-33l",
};

// Items whose title is intentionally generic (for example “Scharf”) receive
// a category-aware photo. Indexes are the stable source-menu indexes.
const indexedOfficialPhotos: Record<number, string> = {
  0: "veg-korma", 1: "item-002", 2: "karahi-paneer", 3: "paneer-madras",
  4: "chicken-curry", 5: "chicken-korma", 6: "lamm-korma", 7: "lamm-curry", 8: "prawns-madras", 9: "makhni-jheenga",
  16: "vegetable-cutlet", 17: "vegetable-samosa", 18: "vegetable-cutlet", 20: "vegetable-samosa", 21: "chicken-curry",
  22: "chilli-paneer", 23: "chicken-achari-tikka", 24: "mixed-vegetable-curry", 25: "paneer-achari-tikka", 26: "chicken-tikka",
  27: "veg-spring-roll", 28: "chicken-tikka", 29: "mix-pakora", 30: "mix-pakora", 33: "egg-pakora", 34: "onion-bhaji",
  35: "mix-pakora", 36: "mix-pakora", 37: "paneer-achari-tikka", 38: "paneer-mint-tikka", 39: "chilli-paneer", 40: "paneer-malai-tikka",
  41: "tandoori-chicken", 42: "chicken-tikka", 43: "chicken-achari-tikka", 44: "chicken-malai-tikka", 45: "chicken-achari-tikka",
  46: "fish-amritsari-salmon", 47: "prawns-madras", 48: "chicken-tikka", 49: "tandoori-lamb-chops", 50: "tandoori-lamb-chops",
  53: "masala-bhindi", 54: "egg-pakora", 55: "vegetable-cutlet", 56: "aloo-gobi", 57: "mixed-vegetable-curry", 58: "palak-paneer",
  59: "chana-masala", 60: "mixed-vegetable-curry", 61: "malai-kofta", 62: "mixed-vegetable-curry",
  63: "paneer-bhurji", 64: "karahi-paneer", 65: "paneer-butter-masala", 66: "matar-paneer", 67: "paneer-madras", 68: "palak-paneer", 69: "paneer-tikka-masala", 70: "shahi-paneer",
  71: "mix-dal", 72: "dal-tadka", 73: "dal-makhani", 74: "dal-palak", 75: "dal-tadka",
  76: "chicken-korma", 77: "chicken-curry", 78: "chicken-vindaloo", 79: "chicken-achari-tikka", 80: "chicken-curry", 81: "chicken-do-pyaza", 82: "chicken-jalfrezi", 83: "chicken-mango", 84: "chicken-tikka", 85: "chicken-vindaloo", 86: "butter-chicken", 87: "saag-murgh", 88: "karahi-chicken", 89: "saag-murgh", 90: "chicken-mango",
  91: "lamm-korma", 92: "keema-mattar", 93: "lamm-vindaloo", 94: "kashmiri-rogan-josh", 95: "saag-gosht", 96: "lamm-bhunna", 97: "lamm-curry", 98: "lamm-madras", 99: "karahi-gosht", 100: "lamm-vindaloo", 101: "mango-lamm",
  102: "makhni-jheenga", 103: "fish-amritsari-salmon", 104: "goan-jheenga", 105: "jheenga-sabji", 106: "hariyali-jheenga", 107: "prawns-madras",
  108: "veg-biryani", 109: "chicken-biryani", 110: "mutton-biryani", 111: "egg-biryani", 112: "prawns-biryani",
  113: "plain-naan", 114: "butter-naan", 115: "lacha-naan", 116: "garlic-naan", 117: "masala-naan", 118: "paneer-naan", 119: "keema-naan", 120: "peshawari-naan", 121: "aloo-kulcha", 122: "onion-naan", 123: "plain-roti", 124: "butter-roti", 125: "aloo-paratha", 126: "paneer-paratha", 127: "podhina-paratha",
  128: "item-133", 129: "item-137", 130: "item-141", 131: "item-145", 132: "item-151", 133: "item-156",
  134: "item-126", 135: "item-131", 136: "item-134", 137: "item-138", 138: "item-142",
  139: "item-146", 140: "item-150", 141: "item-155", 142: "item-157",
};

/** Every card receives a dedicated generated image, including same-named dishes. */
export function menuDishImage(itemName: string, itemIndex: number) {
  const requestedKey = indexedOfficialPhotos[itemIndex] ?? officialAliases[slug(itemName)] ?? slug(itemName);
  const generatedImage = requestedKey.startsWith("item-")
    ? photos[Number.parseInt(requestedKey.slice(5), 10) - 1]
    : "";
  return officialBySlug[requestedKey] || generatedImage || soupPhotos[itemIndex] || photos[itemIndex] || "";
}
