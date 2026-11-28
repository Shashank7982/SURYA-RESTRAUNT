import { ObjectId } from "mongodb";
import { menu } from "../../data/menu";
import type { OrderStatus, ReservationInput, ReservationStatus, StaffRole } from "./models";

/**
 * Local-only fixtures. Auto-enabled when no MONGODB_URI is configured, which
 * means there is no live database and the app must use in-memory demo data.
 * Cannot activate in production even if MONGODB_URI is missing.
 */
export function isDemoMode() {
  // Build tools replace `process.env` accesses. Reading Node's runtime global
  // keeps this guard intact in the optimized local server.
  const runtimeProcess = globalThis["process" as keyof typeof globalThis] as
    { env?: Record<string, string | undefined> } | undefined;
  const environment = runtimeProcess?.env?.["NODE_ENV"];
  // Never run demo mode in production.
  if (environment === "production") return false;
  // If no MongoDB URI is configured there is no database to connect to,
  // so we must use demo mode regardless of any explicit flag.
  const mongoUri = runtimeProcess?.env?.["MONGODB_URI"];
  if (!mongoUri) return true;
  // Explicit opt-in flags (for when a URI exists but demo is still wanted).
  if (runtimeProcess?.env?.["DEMO_MODE"] === "true") return true;
  if (runtimeProcess?.env?.["VITE_DEMO_MODE"] === "true") return true;
  return false;
}

type DemoStaff = {
  _id: ObjectId;
  name: string;
  email: string;
  password: string;
  role: StaffRole;
  active: boolean;
  sessionVersion: number;
};

const staff: DemoStaff[] = [
  {
    _id: new ObjectId("000000000000000000000001"),
    name: "Demo Owner",
    email: "owner@surya.test",
    password: "SuryaOwner2026!",
    role: "owner",
    active: true,
    sessionVersion: 1,
  },
  {
    _id: new ObjectId("000000000000000000000002"),
    name: "Demo Manager",
    email: "manager@surya.test",
    password: "SuryaManager2026!",
    role: "manager",
    active: true,
    sessionVersion: 1,
  },
  {
    _id: new ObjectId("000000000000000000000003"),
    name: "Demo Kitchen",
    email: "kitchen@surya.test",
    password: "SuryaKitchen2026!",
    role: "kitchen",
    active: true,
    sessionVersion: 1,
  },
];

type DemoOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  orderType: "dine_in" | "pickup" | "delivery";
  tableNumber: string | null;
  pickupDate: string;
  pickupTime: string;
  items: Array<{
    menuItemId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  total: number;
  status: OrderStatus;
  paymentStatus: "unpaid" | "paid";
  note: string | null;
  createdAt: string;
  completedAt: string | null;
};

const date = new Date().toISOString().slice(0, 10);
const orders: DemoOrder[] = [
  {
    id: "100000000000000000000001",
    orderNumber: "SUR-DEMO-001",
    customerName: "Anna Berger",
    orderType: "dine_in",
    tableNumber: "G1",
    pickupDate: date,
    pickupTime: "18:30",
    items: [
      { menuItemId: "vorspeisen-1", name: "Samosa", unitPrice: 5.9, quantity: 2, lineTotal: 11.8 },
    ],
    total: 11.8,
    status: "new",
    paymentStatus: "unpaid",
    note: "Mild please",
    createdAt: new Date().toISOString(),
    completedAt: null,
  },
  {
    id: "100000000000000000000002",
    orderNumber: "SUR-DEMO-002",
    customerName: "Lukas Mayer",
    orderType: "dine_in",
    tableNumber: "I2",
    pickupDate: date,
    pickupTime: "19:00",
    items: [
      {
        menuItemId: "vegetarisch-1",
        name: "Dal Makhani",
        unitPrice: 14.9,
        quantity: 1,
        lineTotal: 14.9,
      },
    ],
    total: 14.9,
    status: "preparing",
    paymentStatus: "unpaid",
    note: null,
    createdAt: new Date().toISOString(),
    completedAt: null,
  },
  {
    id: "100000000000000000000003",
    orderNumber: "SUR-DEMO-003",
    customerName: "Eva Koch",
    orderType: "dine_in",
    tableNumber: "G3",
    pickupDate: date,
    pickupTime: "19:15",
    items: [
      {
        menuItemId: "huhn-1",
        name: "Butter Chicken",
        unitPrice: 17.9,
        quantity: 1,
        lineTotal: 17.9,
      },
    ],
    total: 17.9,
    status: "ready",
    paymentStatus: "unpaid",
    note: null,
    createdAt: new Date().toISOString(),
    completedAt: null,
  },
  {
    id: "100000000000000000000004",
    orderNumber: "SUR-DEMO-004",
    customerName: "Martin Wolf",
    orderType: "dine_in",
    tableNumber: "I4",
    pickupDate: date,
    pickupTime: "17:45",
    items: [
      {
        menuItemId: "huhn-1",
        name: "Butter Chicken",
        unitPrice: 17.9,
        quantity: 2,
        lineTotal: 35.8,
      },
    ],
    total: 35.8,
    status: "completed",
    paymentStatus: "paid",
    note: null,
    createdAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  },
];

type DemoReservation = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  date: string;
  time: string;
  guests: number;
  note: string | null;
  status: ReservationStatus;
  createdAt: string;
};
const reservations: DemoReservation[] = [
  {
    id: "200000000000000000000001",
    name: "Sophie Gruber",
    email: "sophie@example.test",
    phone: "+43 660 123456",
    date,
    time: "18:00",
    guests: 2,
    note: null,
    status: "confirmed" as ReservationStatus,
    createdAt: new Date().toISOString(),
  },
  {
    id: "200000000000000000000002",
    name: "Jonas Kern",
    email: "jonas@example.test",
    phone: "+43 660 555555",
    date,
    time: "19:30",
    guests: 4,
    note: "Window table",
    status: "pending" as ReservationStatus,
    createdAt: new Date().toISOString(),
  },
];

export function findDemoStaff(email: string) {
  return staff.find((user) => user.email === email.toLowerCase());
}
export function findDemoStaffById(id: string) {
  return staff.find((user) => user._id.toHexString() === id);
}
export function listDemoStaff() {
  return staff.map(({ _id, password: _password, ...user }) => ({ id: _id.toHexString(), ...user }));
}
export function createDemoStaff(input: {
  name: string;
  email: string;
  password: string;
  role: Exclude<StaffRole, "owner">;
}) {
  if (findDemoStaff(input.email)) throw new Error("A staff account already exists for this email.");
  const user: DemoStaff = {
    _id: new ObjectId(),
    name: input.name,
    email: input.email.toLowerCase(),
    password: input.password,
    role: input.role,
    active: true,
    sessionVersion: 1,
  };
  staff.push(user);
  return { id: user._id.toHexString(), name: user.name, email: user.email, role: user.role };
}
export function getDemoKitchenOrders() {
  return orders.filter((order) => !["completed", "cancelled"].includes(order.status));
}
export function getDemoOperationsOrders() {
  return [...orders].reverse();
}
export function updateDemoOrder(orderId: string, status: OrderStatus, role: StaffRole) {
  const order = orders.find((item) => item.id === orderId);
  if (!order) throw new Error("Order not found.");
  const transitions: Record<OrderStatus, OrderStatus[]> = {
    new: ["accepted", "cancelled"],
    accepted: ["preparing", "cancelled"],
    preparing: ["ready", "cancelled"],
    ready: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
  };
  if (!transitions[order.status].includes(status))
    throw new Error("This order status change is not allowed.");
  if (role === "kitchen" && !["accepted", "preparing", "ready"].includes(status))
    throw new Error("Kitchen staff cannot complete or cancel orders.");
  order.status = status;
  if (status === "completed") {
    order.paymentStatus = "paid";
    order.completedAt = new Date().toISOString();
  }
  return { ok: true };
}
export function getDemoReservations() {
  return reservations;
}
export function createDemoReservation(input: ReservationInput) {
  const reservation = {
    id: new ObjectId().toHexString(),
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    seatingPreference: input.seatingPreference,
    seatingNote: input.seatingNote || null,
    date: input.date,
    time: input.time,
    guests: input.guests,
    note: input.note || null,
    status: "pending" as ReservationStatus,
    createdAt: new Date().toISOString(),
  };
  reservations.unshift(reservation);
  return {
    id: reservation.id,
    status: reservation.status,
    confirmationToken: "demo-reservation-token",
  };
}
export function updateDemoReservation(id: string, status: ReservationStatus) {
  const reservation = reservations.find((item) => item.id === id);
  if (!reservation) throw new Error("Reservation not found.");
  reservation.status = status;
  return { ok: true };
}

function businessDateKey(value: string | Date | null) {
  if (!value) return null;
  const dateValue = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dateValue.valueOf())) return null;
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Europe/Vienna",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dateValue);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values["year"]}-${values["month"]}-${values["day"]}`;
}

export function getDemoDashboard() {
  const todayKey = businessDateKey(new Date());
  const monthKey = todayKey?.slice(0, 7);
  const completed = orders.filter((order) => order.status === "completed");
  const todayOrders = completed.filter(
    (order) => businessDateKey(order.completedAt) === todayKey,
  );
  const monthOrders = completed.filter(
    (order) => businessDateKey(order.completedAt)?.startsWith(monthKey ?? "") ?? false,
  );
  const revenueFor = (periodOrders: DemoOrder[]) =>
    periodOrders.reduce((total, order) => total + order.total, 0);
  const items = new Map<string, { quantity: number; revenue: number }>();
  monthOrders
    .flatMap((order) => order.items)
    .forEach((item) => {
      const current = items.get(item.name) ?? { quantity: 0, revenue: 0 };
      current.quantity += item.quantity;
      current.revenue += item.lineTotal;
      items.set(item.name, current);
    });
  return {
    today: { revenue: revenueFor(todayOrders), orders: todayOrders.length },
    month: { revenue: revenueFor(monthOrders), orders: monthOrders.length },
    kitchenQueue: getDemoKitchenOrders().length,
    topItems: [...items.entries()].map(([name, item]) => ({ name, ...item })),
  };
}
export function getDemoAvailability() {
  return [
    "11:30",
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "17:30",
    "18:00",
    "18:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
    "21:30",
  ];
}
export function createDemoOrder(input: {
  customerName: string;
  orderType: "dine_in" | "pickup" | "delivery";
  tableNumber?: string | undefined;
  pickupDate: string;
  pickupTime: string;
  note?: string | undefined;
  items: Array<{ menuItemId: string; quantity: number }>;
}) {
  const menuItems = menu.flatMap((category) =>
    category.items.map((item, index) => ({
      id: item.id ?? `${category.id}-${index + 1}`,
      name: item.name,
      price: item.price,
    })),
  );
  const requested = input.items.map((line) => {
    const item = menuItems.find((candidate) => candidate.id === line.menuItemId);
    if (!item) throw new Error("One or more dishes are no longer available.");
    return {
      menuItemId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity: line.quantity,
      lineTotal: item.price * line.quantity,
    };
  });
  const total = requested.reduce((sum, item) => sum + item.lineTotal, 0);
  const order: DemoOrder = {
    id: new ObjectId().toHexString(),
    orderNumber: `SUR-DEMO-${String(orders.length + 1).padStart(3, "0")}`,
    customerName: input.customerName,
    orderType: input.orderType,
    tableNumber: input.orderType === "dine_in" ? input.tableNumber ?? null : null,
    pickupDate: input.pickupDate,
    pickupTime: input.pickupTime,
    items: requested,
    total,
    status: "new",
    paymentStatus: "unpaid",
    note: input.note || null,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };
  orders.unshift(order);
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    total,
    paymentMethod: "cash" as const,
  };
}
