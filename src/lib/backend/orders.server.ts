import { ObjectId, type ClientSession, type Db } from "mongodb";
import { getDb, getMongoClient } from "./database.server";
import { requireStaff } from "./auth.server";
import type { OrderStatus, StaffRole } from "./models";
import { isServiceOpen } from "./reservations.server";

type PublicOrderInput = {
  orderType: "dine_in" | "pickup" | "delivery";
  customerName: string;
  email?: string | undefined;
  phone: string;
  tableNumber?: string | undefined;
  pickupDate: string;
  pickupTime: string;
  deliveryAddress?: string | undefined;
  deliveryCity?: string | undefined;
  deliveryPostalCode?: string | undefined;
  deliveryLandmark?: string | undefined;
  deliveryLatitude?: number | undefined;
  deliveryLongitude?: number | undefined;
  note?: string | undefined;
  items: Array<{ menuItemId: string; quantity: number }>;
};
type MenuItemDocument = {
  id: string;
  name: string;
  price: number;
  available: boolean;
  published: boolean;
};
type OrderItem = {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};
type OrderDocument = {
  _id: ObjectId;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  orderType?: "dine_in" | "pickup" | "delivery";
  tableNumber: string | null;
  pickupDate: string;
  pickupTime: string;
  note: string | null;
  items: OrderItem[];
  subtotal: number;
  total: number;
  deliveryAddress?: string | null;
  deliveryCity?: string | null;
  deliveryPostalCode?: string | null;
  deliveryLandmark?: string | null;
  deliveryLatitude?: number | null;
  deliveryLongitude?: number | null;
  paymentMethod: "cash" | "pay_on_pickup";
  paymentStatus: "unpaid" | "paid";
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
};

function isValidDate(value: string) {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function currentDate() {
  return new Date().toISOString().slice(0, 10);
}

const BUSINESS_TIME_ZONE = "Europe/Vienna";

function zonedDateParts(date: Date, timeZone = BUSINESS_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

function zonedMidnightUtc(year: number, month: number, day: number) {
  const target = Date.UTC(year, month - 1, day);
  let guess = target;
  const formatter = new Intl.DateTimeFormat("en", {
    timeZone: BUSINESS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  // Resolve the local wall-clock midnight to UTC, including DST changes.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(guess)).map(({ type, value }) => [type, value]),
    );
    const represented = Date.UTC(
      Number(parts["year"]),
      Number(parts["month"]) - 1,
      Number(parts["day"]),
      Number(parts["hour"]),
      Number(parts["minute"]),
      Number(parts["second"]),
    );
    guess += target - represented;
  }
  return new Date(guess);
}

async function nextOrderNumber(db: Db, session: ClientSession) {
  const date = currentDate().replaceAll("-", "");
  const counter = await db
    .collection<{ key: string; value: number }>("counters")
    .findOneAndUpdate(
      { key: `order-${date}` },
      { $inc: { value: 1 }, $setOnInsert: { key: `order-${date}` } },
      { upsert: true, returnDocument: "after", session },
    );
  if (!counter) throw new Error("Could not create an order number.");
  return `SUR-${date}-${String(counter.value).padStart(3, "0")}`;
}

function toPublicOrder(order: OrderDocument) {
  return {
    id: order._id.toHexString(),
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    orderType: order.orderType ?? (order.tableNumber ? "dine_in" : "pickup"),
    tableNumber: order.tableNumber,
    pickupDate: order.pickupDate,
    pickupTime: order.pickupTime,
    items: order.items,
    total: order.total,
    status: order.status,
    paymentStatus: order.paymentStatus,
    note: order.note,
    createdAt: order.createdAt.toISOString(),
  };
}

const restaurantCoordinates = { latitude: 47.810762, longitude: 13.007681 };
const deliveryRadiusKm = 10;

function distanceInKilometres(latitude: number, longitude: number) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const latitudeDelta = toRadians(latitude - restaurantCoordinates.latitude);
  const longitudeDelta = toRadians(longitude - restaurantCoordinates.longitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(restaurantCoordinates.latitude)) *
      Math.cos(toRadians(latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function createOrder(input: PublicOrderInput) {
  if (!isValidDate(input.pickupDate) || input.pickupDate < currentDate())
    throw new Error("Please choose a valid future pickup date.");
  if (!(await isServiceOpen(input.pickupDate, input.pickupTime)))
    throw new Error("Please choose a pickup time during our opening hours.");
  if (input.orderType === "dine_in" && !input.tableNumber)
    throw new Error("Please select your table.");
  if (input.orderType === "delivery") {
    if (input.deliveryLatitude === undefined || input.deliveryLongitude === undefined)
      throw new Error("Please verify your delivery location.");
    if (distanceInKilometres(input.deliveryLatitude, input.deliveryLongitude) > deliveryRadiusKm)
      throw new Error("Delivery is available only within 10 km of Surya.");
  }
  const db = await getDb();
  const uniqueItems = new Map<string, number>();
  for (const item of input.items)
    uniqueItems.set(item.menuItemId, (uniqueItems.get(item.menuItemId) ?? 0) + item.quantity);
  const requestedIds = [...uniqueItems.keys()];
  const menuItems = await db
    .collection<MenuItemDocument>("menu_items")
    .find({ id: { $in: requestedIds }, available: true, published: true })
    .toArray();
  if (menuItems.length !== requestedIds.length)
    throw new Error("One or more dishes are no longer available. Please refresh your order.");
  const itemMap = new Map(menuItems.map((item) => [item.id, item]));
  const items = requestedIds.map((menuItemId) => {
    const menuItem = itemMap.get(menuItemId);
    const quantity = uniqueItems.get(menuItemId) ?? 0;
    if (!menuItem || quantity < 1) throw new Error("Invalid order item.");
    return {
      menuItemId,
      name: menuItem.name,
      unitPrice: menuItem.price,
      quantity,
      lineTotal: Math.round(menuItem.price * quantity * 100) / 100,
    };
  });
  const total = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
  const now = new Date();
  const mongoSession = (await getMongoClient()).startSession();
  const orderId = new ObjectId();
  let orderNumber = "";
  try {
    await mongoSession.withTransaction(async () => {
      orderNumber = await nextOrderNumber(db, mongoSession);
      await db.collection<OrderDocument>("orders").insertOne(
        {
          _id: orderId,
          orderNumber,
          customerName: input.customerName,
          email: input.email?.toLowerCase() ?? "",
          phone: input.phone,
          orderType: input.orderType,
          tableNumber: input.orderType === "dine_in" ? input.tableNumber ?? null : null,
          pickupDate: input.pickupDate,
          pickupTime: input.pickupTime,
          deliveryAddress: input.orderType === "delivery" ? input.deliveryAddress || null : null,
          deliveryCity: input.orderType === "delivery" ? input.deliveryCity || null : null,
          deliveryPostalCode: input.orderType === "delivery" ? input.deliveryPostalCode || null : null,
          deliveryLandmark: input.orderType === "delivery" ? input.deliveryLandmark || null : null,
          deliveryLatitude: input.orderType === "delivery" ? input.deliveryLatitude ?? null : null,
          deliveryLongitude: input.orderType === "delivery" ? input.deliveryLongitude ?? null : null,
          note: input.note || null,
          items,
          subtotal: total,
          total,
          paymentMethod: "cash",
          paymentStatus: "unpaid",
          status: "new",
          createdAt: now,
          updatedAt: now,
          completedAt: null,
        },
        { session: mongoSession },
      );
      await db
        .collection("order_events")
        .insertOne(
          { orderId, action: "created", actor: "guest", createdAt: now },
          { session: mongoSession },
        );
    });
  } finally {
    await mongoSession.endSession();
  }
  return { id: orderId.toHexString(), orderNumber, total, paymentMethod: "cash" as const };
}

export async function listKitchenOrders() {
  await requireStaff(["owner", "manager", "kitchen"]);
  const db = await getDb();
  const orders = await db
    .collection<OrderDocument>("orders")
    .find({ status: { $in: ["new", "accepted", "preparing", "ready"] } })
    .sort({ pickupDate: 1, pickupTime: 1, createdAt: 1 })
    .limit(250)
    .toArray();
  return orders.map(toPublicOrder);
}

export async function listOperationsOrders() {
  await requireStaff(["owner", "manager"]);
  const db = await getDb();
  const orders = await db
    .collection<OrderDocument>("orders")
    .find({})
    .sort({ createdAt: -1 })
    .limit(300)
    .toArray();
  return orders.map(toPublicOrder);
}

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  new: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const staff = await requireStaff(["owner", "manager", "kitchen"]);
  if (!ObjectId.isValid(orderId)) throw new Error("Invalid order.");
  const db = await getDb();
  const order = await db
    .collection<OrderDocument>("orders")
    .findOne({ _id: new ObjectId(orderId) });
  if (!order) throw new Error("Order not found.");
  if (!allowedTransitions[order.status].includes(status))
    throw new Error("This order status change is not allowed.");
  const role = staff.role as StaffRole;
  if (role === "kitchen" && !["accepted", "preparing", "ready"].includes(status))
    throw new Error("Kitchen staff cannot complete or cancel orders.");
  const now = new Date();
  await db.collection<OrderDocument>("orders").updateOne(
    { _id: order._id },
    {
      $set: {
        status,
        updatedAt: now,
        completedAt: status === "completed" ? now : order.completedAt,
        paymentStatus: status === "completed" ? "paid" : order.paymentStatus,
      },
    },
  );
  await Promise.all([
    db.collection("order_events").insertOne({
      orderId: order._id,
      action: `status:${status}`,
      actor: staff._id,
      createdAt: now,
    }),
    db.collection("audit_log").insertOne({
      action: "order.status_updated",
      staffId: staff._id,
      subjectId: order._id,
      details: { status },
      createdAt: now,
    }),
  ]);
  return { ok: true };
}

export async function getOwnerDashboard() {
  await requireStaff(["owner"]);
  const db = await getDb();
  const now = new Date();
  const { year, month: monthText, day } = zonedDateParts(now);
  const yearNumber = Number(year);
  const monthNumber = Number(monthText);
  const dayNumber = Number(day);
  const todayStart = zonedMidnightUtc(yearNumber, monthNumber, dayNumber);
  const tomorrowStart = zonedMidnightUtc(yearNumber, monthNumber, dayNumber + 1);
  const monthStart = zonedMidnightUtc(yearNumber, monthNumber, 1);
  const nextMonthStart = zonedMidnightUtc(
    monthNumber === 12 ? yearNumber + 1 : yearNumber,
    monthNumber === 12 ? 1 : monthNumber + 1,
    1,
  );
  const [today, month, kitchenQueue, topItems] = await Promise.all([
    db
      .collection<OrderDocument>("orders")
      .aggregate([
        {
          $match: {
            status: "completed",
            completedAt: { $gte: todayStart, $lt: tomorrowStart },
          },
        },
        { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
      ])
      .toArray(),
    db
      .collection<OrderDocument>("orders")
      .aggregate([
        {
          $match: {
            status: "completed",
            completedAt: { $gte: monthStart, $lt: nextMonthStart },
          },
        },
        { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
      ])
      .toArray(),
    db
      .collection<OrderDocument>("orders")
      .countDocuments({ status: { $in: ["new", "accepted", "preparing", "ready"] } }),
    db
      .collection<OrderDocument>("orders")
      .aggregate([
        {
          $match: {
            status: "completed",
            completedAt: { $gte: monthStart, $lt: nextMonthStart },
          },
        },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            quantity: { $sum: "$items.quantity" },
            revenue: { $sum: "$items.lineTotal" },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ])
      .toArray(),
  ]);
  return {
    today: {
      revenue: Number(today[0]?.["revenue"] ?? 0),
      orders: Number(today[0]?.["orders"] ?? 0),
    },
    month: {
      revenue: Number(month[0]?.["revenue"] ?? 0),
      orders: Number(month[0]?.["orders"] ?? 0),
    },
    kitchenQueue,
    topItems: topItems.map((item) => ({
      name: String(item["_id"]),
      quantity: Number(item["quantity"]),
      revenue: Number(item["revenue"]),
    })),
  };
}
