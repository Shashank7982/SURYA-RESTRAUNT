import { MongoClient, ServerApiVersion, type Db } from "mongodb";
import { hash } from "bcryptjs";
import { defaultRestaurantSettings, defaultServicePeriods } from "./models";
import { menu } from "../../data/menu";

type StaffSeedDocument = {
  email: string;
  passwordHash: string;
  name: string;
  role: string;
  active: boolean;
  sessionVersion: number;
  createdAt: Date;
  updatedAt: Date;
};

const globalForMongo = globalThis as unknown as {
  mongoClientPromise?: Promise<MongoClient>;
  mongoIndexesPromise?: Promise<void>;
};

function getMongoUri() {
  const uri = process.env["MONGODB_URI"];
  if (!uri) {
    throw new Error("Database is not configured. Add MONGODB_URI to the server environment.");
  }
  return uri;
}

export function isDatabaseConfigured() {
  return Boolean(process.env["MONGODB_URI"]);
}

export async function getMongoClient() {
  if (!globalForMongo.mongoClientPromise) {
    const client = new MongoClient(getMongoUri(), {
      appName: "surya-restaurant",
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      // Keep page and action requests responsive if Atlas is still provisioning
      // or temporarily unreachable. A rejected connection can be retried later.
      serverSelectionTimeoutMS: 4_000,
      connectTimeoutMS: 4_000,
      maxPoolSize: 10,
    });
    const connection = client.connect();
    globalForMongo.mongoClientPromise = connection;
    void connection.catch(() => {
      if (globalForMongo.mongoClientPromise === connection) {
        globalForMongo.mongoClientPromise = undefined;
      }
      void client.close().catch(() => undefined);
    });
  }
  return globalForMongo.mongoClientPromise;
}

async function seedInitialContent(db: Db) {
  const existingCategory = await db.collection("menu_categories").findOne({});
  if (existingCategory) return;
  const now = new Date();
  await db.collection("menu_categories").insertMany(
    menu.map((category, order) => ({
      id: category.id,
      name: category.name,
      order,
      published: true,
      createdAt: now,
      updatedAt: now,
    })),
  );
  await db.collection("menu_items").insertMany(
    menu.flatMap((category) =>
      category.items.map((item, index) => ({
        id: `${category.id}-${index + 1}`,
        categoryId: category.id,
        name: item.name,
        description: item.desc,
        price: item.price,
        vegetarian: item.veg,
        allergens: [],
        available: true,
        published: true,
        createdAt: now,
        updatedAt: now,
      })),
    ),
  );
}

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection("staff_users").createIndex({ email: 1 }, { unique: true }),
    db.collection("guest_users").createIndex({ email: 1 }, { unique: true }),
    db.collection("reservations").createIndex({ date: 1, time: 1, status: 1 }),
    db.collection("reservations").createIndex({ confirmationToken: 1 }, { unique: true }),
    db.collection("reservation_slots").createIndex({ date: 1, time: 1 }, { unique: true }),
    db.collection("menu_categories").createIndex({ id: 1 }, { unique: true }),
    db.collection("menu_items").createIndex({ id: 1 }, { unique: true }),
    db.collection("restaurant_settings").createIndex({ key: 1 }, { unique: true }),
    db.collection("content_blocks").createIndex({ key: 1, locale: 1 }, { unique: true }),
    db.collection("audit_log").createIndex({ createdAt: -1 }),
    db.collection("orders").createIndex({ status: 1, pickupDate: 1, pickupTime: 1 }),
    db.collection("orders").createIndex({ orderNumber: 1 }, { unique: true }),
    db.collection("orders").createIndex({ completedAt: -1 }),
    db.collection("order_events").createIndex({ orderId: 1, createdAt: -1 }),
  ]);

  await db.collection("restaurant_settings").updateOne(
    { key: "booking" },
    {
      $setOnInsert: {
        key: "booking",
        ...defaultRestaurantSettings,
        servicePeriods: defaultServicePeriods,
        blackoutDates: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { upsert: true },
  );

  const adminEmail = process.env["ADMIN_EMAIL"]?.trim().toLowerCase();
  const adminPassword = process.env["ADMIN_PASSWORD"];
  if (adminEmail && adminPassword) {
    const staffUsers = db.collection<StaffSeedDocument>("staff_users");
    const existing = await staffUsers.findOne({ email: adminEmail });
    if (!existing) {
      await staffUsers.insertOne({
        email: adminEmail,
        passwordHash: await hash(adminPassword, 12),
        name: "Restaurant owner",
        role: "owner",
        active: true,
        sessionVersion: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }
  await seedInitialContent(db);
}

export async function getDb() {
  const client = await getMongoClient();
  const db = client.db(process.env["MONGODB_DB_NAME"] || "surya_restaurant");
  if (!globalForMongo.mongoIndexesPromise) {
    const indexes = ensureIndexes(db);
    globalForMongo.mongoIndexesPromise = indexes;
    void indexes.catch(() => {
      if (globalForMongo.mongoIndexesPromise === indexes) {
        globalForMongo.mongoIndexesPromise = undefined;
      }
    });
  }
  await globalForMongo.mongoIndexesPromise;
  return db;
}
