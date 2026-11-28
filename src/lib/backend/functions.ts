import { createServerFn } from "@tanstack/react-start";
import {
  availabilityInputSchema,
  contentBlockInputSchema,
  createStaffSchema,
  guestReservationActionSchema,
  guestRegisterSchema,
  loginInputSchema,
  menuCategoryInputSchema,
  menuItemInputSchema,
  reservationInputSchema,
  restaurantSettingsSchema,
  staffReservationUpdateSchema,
  publicOrderSchema,
  staffOrderUpdateSchema,
} from "./models";
import {
  createStaffUser,
  getCurrentStaff,
  getCurrentGuest,
  loginGuest,
  listStaffUsers,
  loginStaff,
  logoutGuest,
  logoutStaff,
  requireStaff,
  requireGuest,
  registerGuest,
} from "./auth.server";
import {
  cancelReservationByToken,
  createReservation,
  getAvailability,
  listReservations,
  updateReservationStatus,
} from "./reservations.server";
import { listPublishedMenu, upsertMenuCategory, upsertMenuItem } from "./menu.server";
import { getDb, isDatabaseConfigured } from "./database.server";
import { assertOrderRateLimit, assertReservationRateLimit } from "./rate-limit.server";
import {
  createOrder,
  getOwnerDashboard,
  listKitchenOrders,
  listOperationsOrders,
  updateOrderStatus,
} from "./orders.server";
import {
  createDemoOrder,
  createDemoReservation,
  createDemoStaff,
  getDemoAvailability,
  getDemoDashboard,
  getDemoKitchenOrders,
  getDemoOperationsOrders,
  getDemoReservations,
  isDemoMode,
  listDemoStaff,
  updateDemoOrder,
  updateDemoReservation,
} from "./demo.server";

type ContentBlockDocument = {
  key: string;
  locale: string;
  value: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export const getBackendStatus = createServerFn({ method: "GET" }).handler(async () => ({
  configured: isDatabaseConfigured(),
}));

export const getAvailableReservationSlots = createServerFn({ method: "POST" })
  .validator(availabilityInputSchema)
  .handler(({ data }) =>
    isDemoMode() ? getDemoAvailability() : getAvailability(data.date, data.guests),
  );

export const submitReservation = createServerFn({ method: "POST" })
  .validator(reservationInputSchema)
  .handler(async ({ data }) => {
    assertReservationRateLimit();
    if (isDemoMode()) return createDemoReservation(data);
    return createReservation(data);
  });

export const registerGuestAccount = createServerFn({ method: "POST" })
  .validator(guestRegisterSchema)
  .handler(({ data }) => registerGuest(data));
export const loginGuestAccount = createServerFn({ method: "POST" })
  .validator(loginInputSchema)
  .handler(({ data }) => loginGuest(data.email, data.password));
export const logoutGuestAccount = createServerFn({ method: "POST" }).handler(() => logoutGuest());
export const currentGuest = createServerFn({ method: "GET" }).handler(() => getCurrentGuest());

export const login = createServerFn({ method: "POST" })
  .validator(loginInputSchema)
  .handler(({ data }) => loginStaff(data.email, data.password));

export const logout = createServerFn({ method: "POST" }).handler(() => logoutStaff());
export const currentStaff = createServerFn({ method: "GET" }).handler(() => getCurrentStaff());

export const getAdminReservations = createServerFn({ method: "GET" })
  .validator((value: unknown) => ({
    date:
      typeof value === "object" && value && "date" in value && typeof value.date === "string"
        ? value.date
        : undefined,
  }))
  .handler(async ({ data }) => {
    if (isDemoMode()) {
      await requireStaff(["owner", "manager"]);
      return getDemoReservations();
    }
    return listReservations(data.date);
  });

export const setReservationStatus = createServerFn({ method: "POST" })
  .validator(staffReservationUpdateSchema)
  .handler(async ({ data }) => {
    if (isDemoMode()) {
      await requireStaff(["owner", "manager"]);
      return updateDemoReservation(data.reservationId, data.status);
    }
    return updateReservationStatus(data.reservationId, data.status, data.note);
  });

export const getPublicMenu = createServerFn({ method: "GET" }).handler(async () => {
  if (!isDatabaseConfigured()) return null;
  return listPublishedMenu();
});

export const saveMenuCategory = createServerFn({ method: "POST" })
  .validator(menuCategoryInputSchema)
  .handler(({ data }) => upsertMenuCategory(data));

export const saveMenuItem = createServerFn({ method: "POST" })
  .validator(menuItemInputSchema)
  .handler(({ data }) => upsertMenuItem(data));

export const saveBookingSettings = createServerFn({ method: "POST" })
  .validator(restaurantSettingsSchema)
  .handler(async ({ data }) => {
    const staff = await requireStaff(["owner", "manager"]);
    const db = await getDb();
    const now = new Date();
    await db
      .collection("restaurant_settings")
      .updateOne({ key: "booking" }, { $set: { ...data, updatedAt: now } });
    await db
      .collection("audit_log")
      .insertOne({ action: "booking.settings_updated", staffId: staff._id, createdAt: now });
    return { ok: true };
  });

export const cancelGuestReservation = createServerFn({ method: "POST" })
  .validator(guestReservationActionSchema)
  .handler(({ data }) => cancelReservationByToken(data.token));

export const getPublicContent = createServerFn({ method: "GET" })
  .validator((value: unknown) => {
    const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
    return {
      key: typeof record["key"] === "string" ? record["key"] : "",
      locale:
        record["locale"] === "de" || record["locale"] === "en" ? record["locale"] : ("de" as const),
    };
  })
  .handler(async ({ data }) => {
    if (!isDatabaseConfigured() || !data.key) return null;
    const db = await getDb();
    const content = await db
      .collection<ContentBlockDocument>("content_blocks")
      .findOne({ key: data.key, locale: data.locale, published: true });
    return content ? { key: content.key, locale: content.locale, value: content.value } : null;
  });

export const saveContentBlock = createServerFn({ method: "POST" })
  .validator(contentBlockInputSchema)
  .handler(async ({ data }) => {
    const staff = await requireStaff(["owner", "manager", "editor"]);
    const db = await getDb();
    const now = new Date();
    await db
      .collection("content_blocks")
      .updateOne(
        { key: data.key, locale: data.locale },
        { $set: { ...data, updatedAt: now }, $setOnInsert: { createdAt: now } },
        { upsert: true },
      );
    await db.collection("audit_log").insertOne({
      action: "content.block_upserted",
      staffId: staff._id,
      details: { key: data.key, locale: data.locale },
      createdAt: now,
    });
    return { ok: true };
  });

export const submitOrder = createServerFn({ method: "POST" })
  .validator(publicOrderSchema)
  .handler(({ data }) => {
    assertOrderRateLimit();
    if (isDemoMode()) return createDemoOrder(data);
    return createOrder(data);
  });

export const getKitchenOrders = createServerFn({ method: "GET" }).handler(async () => {
  if (isDemoMode()) {
    await requireStaff(["owner", "manager", "kitchen"]);
    return getDemoKitchenOrders();
  }
  return listKitchenOrders();
});
export const getOperationsOrders = createServerFn({ method: "GET" }).handler(async () => {
  if (isDemoMode()) {
    await requireStaff(["owner", "manager"]);
    return getDemoOperationsOrders();
  }
  return listOperationsOrders();
});
export const setOrderStatus = createServerFn({ method: "POST" })
  .validator(staffOrderUpdateSchema)
  .handler(async ({ data }) => {
    if (isDemoMode()) {
      const staff = await requireStaff(["owner", "manager", "kitchen"]);
      return updateDemoOrder(data.orderId, data.status, staff.role);
    }
    return updateOrderStatus(data.orderId, data.status);
  });
export const getOwnerAnalytics = createServerFn({ method: "GET" }).handler(async () => {
  if (isDemoMode()) {
    await requireStaff(["owner"]);
    return { ...getDemoDashboard(), dataSource: "demo" as const, generatedAt: new Date().toISOString() };
  }
  return {
    ...(await getOwnerDashboard()),
    dataSource: "mongodb" as const,
    generatedAt: new Date().toISOString(),
  };
});
export const getStaffUsers = createServerFn({ method: "GET" }).handler(async () => {
  if (isDemoMode()) {
    await requireStaff(["owner"]);
    return listDemoStaff();
  }
  return listStaffUsers();
});
export const createStaff = createServerFn({ method: "POST" })
  .validator(createStaffSchema)
  .handler(async ({ data }) => {
    if (isDemoMode()) {
      await requireStaff(["owner"]);
      return createDemoStaff(data);
    }
    return createStaffUser(data);
  });
