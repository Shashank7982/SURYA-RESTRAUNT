import sourceMenu from "./surya-menu-catalog.json";
import { menu, type MenuCategory, type MenuItem } from "./menu";

function normalized(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function categoryForDish(name: string, ids: Set<string>) {
  const value = normalized(name);
  const existing = (id: string) => (ids.has(id) ? id : "vorspeisen");

  if (/soup|shorba/.test(value)) return existing("suppen");
  if (/beer|bier/.test(value)) return existing("alkoholische-getraenke");
  if (/lassi|juice|saft|cola|fanta|sprite|water|wasser|tea|eistee/.test(value))
    return existing("alkoholfreie-getraenke");
  if (/pappadum|samosa|cutlet|springroll|pakora/.test(value)) return existing("vorspeisen");
  if (/naan|roti|paratha|kulcha/.test(value)) return existing("naan-fladenbrot");
  if (/biryani/.test(value)) return existing("biryani");
  if (/prawn|jheenga|fish|salmon|seafood/.test(value)) return existing("meeresfruechte");
  if (/lambchop|chickentikka|acharitikka/.test(value)) return existing("fleisch-aus-dem-tandoor");
  if (/paneerachari|paneermalai/.test(value)) return existing("paneer-aus-dem-tandoor");
  if (/lamm|lamb|gosht|mutton|keema/.test(value)) return existing("lamm");
  if (/chicken|murgh/.test(value)) return existing("huhn");
  if (/paneer/.test(value)) return existing("paneer");
  if (/dal/.test(value)) return existing("dal");
  return existing("vorspeisen");
}

function isVegetarian(name: string) {
  return !/chicken|murgh|lamm|lamb|gosht|mutton|keema|fish|salmon|prawn|jheenga|seafood|beer|bier/i.test(
    name,
  );
}

/** Uses all rows from the supplied file as the menu's dish source, preserving their order and values. */
export function sourceCatalogMenu(): MenuCategory[] {
  const categories = menu.map((category) => ({ ...category, items: [] as MenuItem[] }));
  const ids = new Set(categories.map((category) => category.id));

  sourceMenu.forEach((dish, index) => {
    const categoryId = categoryForDish(dish.dish_name, ids);
    const category = categories.find((item) => item.id === categoryId) ?? categories[0];
    if (!category) return;

    category.items.push({
      id: `source-menu-${index}`,
      name: dish.dish_name,
      desc: "",
      price: dish.price,
      veg: isVegetarian(dish.dish_name),
    });
  });

  return categories.filter((category) => category.items.length > 0);
}
