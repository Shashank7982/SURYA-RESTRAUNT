import { z } from "zod";

const emailAddressSchema = z
  .string()
  .trim()
  .email()
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter an email with @ and a domain dot.")
  .max(254);
const phoneNumberSchema = z.string().trim().regex(/^\d{10}$/, "Enter exactly 10 digits.");
const accountPasswordSchema = z
  .string()
  .min(8)
  .max(256)
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter.");

export const reservationStatuses = [
  "pending",
  "confirmed",
  "seated",
  "completed",
  "declined",
  "cancelled_by_guest",
  "cancelled_by_staff",
  "no_show",
] as const;

export const staffRoles = ["owner", "manager", "kitchen", "editor"] as const;
export const staffRoleSchema = z.enum(staffRoles);
export type StaffRole = z.infer<typeof staffRoleSchema>;

export const reservationStatusSchema = z.enum(reservationStatuses);
export type ReservationStatus = z.infer<typeof reservationStatusSchema>;

export const reservationInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailAddressSchema,
  phone: phoneNumberSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  guests: z.coerce.number().int().min(1).max(20),
  seatingPreference: z
    .enum(["no_preference", "indoor", "outdoor", "corner", "other"])
    .default("no_preference"),
  seatingNote: z.string().trim().max(250).optional().or(z.literal("")),
  note: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type ReservationInput = z.infer<typeof reservationInputSchema>;

export const availabilityInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guests: z.coerce.number().int().min(1).max(20),
});

export const loginInputSchema = z.object({
  email: emailAddressSchema,
  password: z.string().min(8).max(256),
});

export const guestRegisterSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailAddressSchema,
  phone: phoneNumberSchema,
  password: accountPasswordSchema,
});

export const menuItemInputSchema = z.object({
  id: z.string().trim().min(2).max(120),
  categoryId: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().min(2).max(600),
  price: z.coerce.number().nonnegative().max(999),
  vegetarian: z.boolean(),
  allergens: z.array(z.string().trim().min(1).max(32)).max(20).default([]),
  available: z.boolean().default(true),
  published: z.boolean().default(true),
});

export const menuCategoryInputSchema = z.object({
  id: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(120),
  order: z.coerce.number().int().min(0).max(999),
  published: z.boolean().default(true),
});

export const staffReservationUpdateSchema = z.object({
  reservationId: z.string().length(24),
  status: reservationStatusSchema,
  note: z.string().trim().max(1000).optional(),
});

export const guestReservationActionSchema = z.object({
  token: z.string().min(20).max(200),
  action: z.literal("cancel"),
});

export const contentBlockInputSchema = z.object({
  key: z.string().trim().min(2).max(120),
  locale: z.enum(["de", "en"]),
  value: z.string().trim().min(1).max(20_000),
  published: z.boolean().default(true),
});

export const orderStatuses = [
  "new",
  "accepted",
  "preparing",
  "ready",
  "completed",
  "cancelled",
] as const;
export const orderStatusSchema = z.enum(orderStatuses);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

const tableNumberSchema = z.enum(["G1", "G2", "G3", "G4", "G5", "I1", "I2", "I3", "I4", "I5"]);

export const publicOrderSchema = z
  .object({
    orderType: z.enum(["dine_in", "pickup", "delivery"]),
    customerName: z.string().trim().min(2).max(120),
    email: emailAddressSchema.optional().or(z.literal("")),
    phone: phoneNumberSchema,
    tableNumber: tableNumberSchema.optional().or(z.literal("")),
    pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    pickupTime: z.string().regex(/^\d{2}:\d{2}$/),
    deliveryAddress: z.string().trim().max(500).optional().or(z.literal("")),
    deliveryCity: z.string().trim().max(120).optional().or(z.literal("")),
    deliveryPostalCode: z.string().trim().max(24).optional().or(z.literal("")),
    deliveryLandmark: z.string().trim().max(240).optional().or(z.literal("")),
    deliveryLatitude: z.coerce.number().min(-90).max(90).optional(),
    deliveryLongitude: z.coerce.number().min(-180).max(180).optional(),
    note: z.string().trim().max(1000).optional().or(z.literal("")),
    items: z
      .array(
        z.object({
          menuItemId: z.string().trim().min(2).max(120),
          quantity: z.coerce.number().int().min(1).max(20),
        }),
      )
      .min(1)
      .max(40),
  })
  .superRefine((data, context) => {
    if (data.orderType === "dine_in" && !data.tableNumber) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["tableNumber"], message: "Please select your table." });
    }
    if (data.orderType === "delivery") {
      for (const field of ["deliveryAddress", "deliveryCity", "deliveryPostalCode"] as const) {
        if (!data[field])
          context.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: "Please complete your delivery address." });
      }
      if (data.deliveryLatitude === undefined || data.deliveryLongitude === undefined)
        context.addIssue({ code: z.ZodIssueCode.custom, path: ["deliveryLatitude"], message: "Please verify your current delivery location." });
    }
  });

export const staffOrderUpdateSchema = z.object({
  orderId: z.string().length(24),
  status: orderStatusSchema,
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailAddressSchema,
  password: accountPasswordSchema,
  role: staffRoleSchema.exclude(["owner"]),
});

export const restaurantSettingsSchema = z.object({
  capacity: z.coerce.number().int().min(1).max(500),
  slotIntervalMinutes: z.coerce.number().int().min(15).max(120),
  leadTimeMinutes: z.coerce.number().int().min(0).max(10080),
  maxAdvanceDays: z.coerce.number().int().min(1).max(730),
  maxPartySizeOnline: z.coerce.number().int().min(1).max(100),
});

export type RestaurantSettings = z.infer<typeof restaurantSettingsSchema>;

export const defaultRestaurantSettings: RestaurantSettings = {
  capacity: 48,
  slotIntervalMinutes: 30,
  leadTimeMinutes: 60,
  maxAdvanceDays: 90,
  maxPartySizeOnline: 12,
};

export type ServicePeriod = {
  days: number[];
  start: string;
  end: string;
  enabled: boolean;
};

export const defaultServicePeriods: ServicePeriod[] = [
  { days: [1, 3, 4, 5, 6, 0], start: "11:30", end: "14:00", enabled: true },
  { days: [1, 3, 4, 5, 6, 0], start: "17:30", end: "22:00", enabled: true },
];
