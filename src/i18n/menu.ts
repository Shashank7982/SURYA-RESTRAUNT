import type { MenuCategory, MenuItem } from "@/data/menu";
import type { Lang } from "./translations";

const englishCategoryNames: Record<string, string> = {
  mittagsangebote: "Lunch specials",
  suppen: "Soups",
  vorspeisen: "Starters",
  pakora: "Pakora",
  salate: "Salads",
  tandoor: "From the tandoor",
  "paneer-aus-dem-tandoor": "Paneer from the tandoor",
  "fleisch-aus-dem-tandoor": "Meat from the tandoor",
  "hauptspeisen-vegetarisch": "Vegetarian main courses",
  paneer: "Paneer",
  huhn: "Chicken",
  lamm: "Lamb",
  meeresfruechte: "Seafood",
  biryani: "Biryani",
  "naan-fladenbrot": "Naan & flatbreads",
  "basmati-reis": "Basmati rice",
  "joghurt-raita": "Yoghurt & raita",
  nachspeisen: "Desserts",
  "alkoholfreie-getraenke": "Non-alcoholic drinks",
  "alkoholische-getraenke": "Alcoholic drinks",
};

const dishNames: Record<string, string> = {
  "Vegetarisches Mittagsangebot mit Dessert": "Vegetarian lunch special with dessert",
  "Vegetarisches Mittagsangebot mit Getränk": "Vegetarian lunch special with drink",
  "Paneer Special Mittagsangebot mit Getränk": "Paneer special lunch with drink",
  "Paneer Special Mittagsangebot mit Dessert": "Paneer special lunch with dessert",
  "Mittagsangebot Huhn mit Getränk": "Chicken lunch special with drink",
  "Mittagsangebot Huhn mit Dessert": "Chicken lunch special with dessert",
  "Mittagsangebot Lamm mit Getränk": "Lamb lunch special with drink",
  "Mittagsangebot Lamm mit Dessert": "Lamb lunch special with dessert",
  "Mittagsangebot Seafood mit Getränk": "Seafood lunch special with drink",
  "Mittagsangebot Seafood mit Dessert": "Seafood lunch special with dessert",
  "Tomaten Shorba": "Tomato Shorba", "Sweet Corn Suppe": "Sweet Corn Soup",
  "Plain Pappadum geröstet": "Roasted plain pappadum", "Gemischter Salat": "Mixed salad",
  "Gemischter Salat mit Paneer aus dem Tandoor": "Mixed salad with tandoor paneer",
  "Gemischter Salat mit Huhn aus dem Tandoor": "Mixed salad with tandoor chicken",
  "Scharf": "Hot & sour", "Gebratener Reis mit Gemüse": "Fried rice with vegetables",
  "Gebratener Reis mit Huhn": "Fried rice with chicken", "Vegetarisches Pilau": "Vegetarian pilau",
  "Plain Reis": "Plain rice", "Kheere Raita": "Cucumber raita", "Römerquelle prickelnd 0,33l": "Römerquelle sparkling 0.33 l",
  "Römerquelle still 0,33l": "Römerquelle still 0.33 l", "Eistee 0,33l": "Iced tea 0.33 l",
  "Eistee 1,5l": "Iced tea 1.5 l", "Mangosaft 1,0l": "Mango juice 1.0 l",
  "Lycheesaft 1,0l": "Lychee juice 1.0 l", "Guavasaft 1,0l": "Guava juice 1.0 l",
  "Kingfisher Bier 0,33l": "Kingfisher beer 0.33 l",
};

const exactDetails: Record<string, string> = {
  "1 vegetarisches Hauptgericht nach Wahl mit Reis und 1 Gulab Jamun": "1 vegetarian main course of your choice with rice and 1 Gulab Jamun",
  "1 vegetarisches Hauptgericht nach Wahl mit Reis, 1 Getränk 0,33l nach Wahl": "1 vegetarian main course of your choice with rice and 1 drink (0.33 l) of your choice",
  "1 Paneer Special nach Wahl mit Reis, 1 Getränk 0,33l nach Wahl": "1 paneer special of your choice with rice and 1 drink (0.33 l) of your choice",
  "1 Paneer Special nach Wahl mit Reis und 1 Gulab Jamun": "1 paneer special of your choice with rice and 1 Gulab Jamun",
  "1 Hauptgericht mit Huhn nach Wahl mit Reis, 1 Getränk 0,33l nach Wahl": "1 chicken main course of your choice with rice and 1 drink (0.33 l) of your choice",
  "1 Hauptgericht mit Huhn nach Wahl mit Reis und 1 Gulab Jamun": "1 chicken main course of your choice with rice and 1 Gulab Jamun",
  "1 Hauptgericht mit Lamm nach Wahl mit Reis, 1 Getränk 0,33l nach Wahl": "1 lamb main course of your choice with rice and 1 drink (0.33 l) of your choice",
  "1 Hauptgericht mit Lamm nach Wahl mit Reis und 1 Gulab Jamun": "1 lamb main course of your choice with rice and 1 Gulab Jamun",
  "1 Hauptgericht mit Seafood nach Wahl mit Reis, 1 Getränk 0,33l nach Wahl": "1 seafood main course of your choice with rice and 1 drink (0.33 l) of your choice",
  "1 Hauptgericht mit Seafood nach Wahl mit Reis und 1 Gulab Jamun": "1 seafood main course of your choice with rice and 1 Gulab Jamun",
  "mit saisonalem Gemüse, Paneerstücke und frittierten Nudeln": "with seasonal vegetables, paneer pieces and fried noodles",
  "mit Hühnerstücke und frittierten Nudeln": "with chicken pieces and fried noodles",
  "cremige Champignonsuppe": "creamy mushroom soup", "unser Kochgeheimnis mit Linsen": "our chef's secret with lentils",
  "Tomatensuppe auf indische Art": "Indian-style tomato soup", "klare Suppe mit Mais, Karotten und frischen Bohnen": "clear soup with corn, carrots and fresh beans",
  "Frischer gemischter Salat": "fresh mixed salad", "Salat mit gegrilltem Paneer": "salad with grilled paneer",
  "Salat mit gegrilltem Huhn": "salad with grilled chicken", "auf indische Art": "Indian style",
  "Naturjoghurt": "plain yoghurt", "Pfirsich oder Zitrone": "peach or lemon", "Dose": "can", "PET-Flasche": "PET bottle",
  "Mineralwasser mit Kohlensäure": "sparkling mineral water", "Stilles Mineralwasser": "still mineral water",
  "Indisches Premium-Bier": "Indian premium beer", "Indisches Premium-Lager": "Indian premium lager",
};

const words: Array<[RegExp, string]> = [
  [/Kartoffel-Patties/g, "potato patties"], [/gefüllte Teigtaschen/g, "filled pastry parcels"], [/Teigtaschen/g, "pastry parcels"],
  [/Kartoffelbratlinge/g, "potato fritters"], [/Spinat-Erbsen-Füllung/g, "spinach and pea filling"], [/Linsenwaffeln/g, "lentil crisps"],
  [/Kichererbsen-Teigmantel/g, "chickpea batter"], [/Kichererbsenteigmantel/g, "chickpea batter"], [/Teigmantel/g, "batter"],
  [/Spezial-Gewürzmischung/g, "special spice blend"], [/nordindischen/g, "North Indian"], [/nordindische/g, "North Indian"],
  [/indische Pfanne/g, "Indian wok"], [/Rahmspinat/g, "creamed spinach"], [/Lorbeerblatt/g, "bay leaf"],
  [/Paprikastücke/g, "bell pepper pieces"], [/Paprika/g, "bell pepper"], [/Chilli/g, "chilli"], [/Chili/g, "chilli"],
  [/Kardamom/g, "cardamom"], [/Zuckersirup/g, "sugar syrup"], [/Milchbällchen/g, "milk dumplings"],
  [/Vollkorn-Fladenbrot/g, "wholewheat flatbread"], [/Fladenbrot/g, "flatbread"], [/Basmatireis/g, "basmati rice"],
  [/Reiseintopf/g, "rice casserole"], [/Safran-/g, "saffron-"], [/Dampf zubereiteter/g, "steam-cooked"],
  [/geschichteter/g, "layered"], [/faschiertes/g, "minced"], [/zerbröselter/g, "crumbled"], [/Paneerbällchen/g, "paneer dumplings"],
  [/Kochgeheimnis/g, "chef's secret"], [/hausgemachtes/g, "house-made"], [/Spezial/g, "special"],
  [/kräftiges/g, "rich"], [/cremiger/g, "creamy"], [/cremige/g, "creamy"], [/pikantes/g, "spiced"],
  [/saisonalem/g, "seasonal"], [/saisonales/g, "seasonal"], [/frischen/g, "fresh"], [/Frischer/g, "fresh"],
  [/Hühnerfilet/g, "chicken fillet"], [/Hühnerstücke/g, "chicken pieces"], [/Hähnchenteile/g, "chicken pieces"], [/Huhn/g, "chicken"],
  [/Lammhackfleisch/g, "minced lamb"], [/Lamm/g, "lamb"], [/Riesengarnelen/g, "king prawns"], [/Garnelen/g, "prawns"],
  [/Gemüse/g, "vegetables"], [/Kartoffeln/g, "potatoes"], [/Kartoffel/g, "potato"], [/Karfiol/g, "cauliflower"], [/Erbsen/g, "peas"],
  [/Zwiebeln/g, "onions"], [/Zwiebel/g, "onion"], [/Tomaten/g, "tomatoes"], [/Spinat/g, "spinach"], [/Champignon/g, "mushroom"],
  [/Kichererbsen/g, "chickpeas"], [/Linsen/g, "lentils"], [/Nüssen/g, "nuts"], [/Nüsse/g, "nuts"], [/Gewürzen/g, "spices"],
  [/Gewürze/g, "spices"], [/Kräutern/g, "herbs"], [/Joghurt/g, "yoghurt"], [/Sahne/g, "cream"], [/Kokos/g, "coconut"],
  [/Kümmel/g, "cumin"], [/Minze/g, "mint"], [/Knoblauch/g, "garlic"], [/Gurke/g, "cucumber"], [/Früchten/g, "fruit"],
  [/gekocht/g, "cooked"], [/gegrillt/g, "grilled"], [/gegrilltes/g, "grilled"], [/gebackenes/g, "battered"], [/gebackene/g, "battered"],
  [/gebraten/g, "fried"], [/geröstet/g, "roasted"], [/gefüllt/g, "filled"], [/mariniert/g, "marinated"], [/frittiert/g, "fried"],
  [/gedämpfte/g, "steamed"], [/serviert/g, "served"], [/Currysauce/g, "curry sauce"], [/mit /g, "with "], [/und /g, "and "], [/in /g, "in "],
];

function translateItem(item: MenuItem): MenuItem {
  const desc = exactDetails[item.desc] ?? words.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), item.desc);
  return { ...item, name: dishNames[item.name] ?? item.name, desc };
}

export function localizeMenu(categories: MenuCategory[], lang: Lang): MenuCategory[] {
  if (lang === "de") return categories;
  return categories.map((category) => ({
    ...category,
    name: englishCategoryNames[category.id] ?? category.name,
    items: category.items.map(translateItem),
  }));
}
