import { getDb } from "./database.server";
import { requireStaff } from "./auth.server";

type MenuCategoryDocument = {
  id: string;
  name: string;
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};
type MenuItemDocument = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  vegetarian: boolean;
  allergens: string[];
  available: boolean;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export async function listPublishedMenu() {
  const db = await getDb();
  const categories = await db
    .collection<MenuCategoryDocument>("menu_categories")
    .find({ published: true })
    .sort({ order: 1, name: 1 })
    .toArray();
  const items = await db
    .collection<MenuItemDocument>("menu_items")
    .find({ published: true, available: true })
    .sort({ name: 1 })
    .toArray();
  return categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      items: items
        .filter((item) => item.categoryId === category.id)
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          vegetarian: item.vegetarian,
          allergens: item.allergens,
        })),
    }))
    .filter((category) => category.items.length > 0);
}

export async function upsertMenuCategory(input: {
  id: string;
  name: string;
  order: number;
  published: boolean;
}) {
  const staff = await requireStaff(["owner", "manager", "editor"]);
  const db = await getDb();
  const now = new Date();
  await db
    .collection("menu_categories")
    .updateOne(
      { id: input.id },
      { $set: { ...input, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  await db.collection("audit_log").insertOne({
    action: "menu.category_upserted",
    staffId: staff._id,
    details: { id: input.id },
    createdAt: now,
  });
  return { ok: true };
}

export async function upsertMenuItem(input: {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  vegetarian: boolean;
  allergens: string[];
  available: boolean;
  published: boolean;
}) {
  const staff = await requireStaff(["owner", "manager", "editor"]);
  const db = await getDb();
  const now = new Date();
  await db
    .collection("menu_items")
    .updateOne(
      { id: input.id },
      { $set: { ...input, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
  await db.collection("audit_log").insertOne({
    action: "menu.item_upserted",
    staffId: staff._id,
    details: { id: input.id },
    createdAt: now,
  });
  return { ok: true };
}
