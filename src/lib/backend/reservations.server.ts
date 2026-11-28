import { ObjectId, type ClientSession, type Db } from "mongodb";
import { randomBytes } from "node:crypto";
import {
  defaultRestaurantSettings,
  type ReservationInput,
  type ReservationStatus,
  type ServicePeriod,
} from "./models";
import { getDb, getMongoClient } from "./database.server";
import { requireStaff } from "./auth.server";

const activeStatuses: ReservationStatus[] = ["pending", "confirmed", "seated"];

type BookingSettings = typeof defaultRestaurantSettings & {
  servicePeriods?: ServicePeriod[];
  blackoutDates?: string[];
};
type ReservationDocument = {
  _id: ObjectId;
  name: string;
  email: string;
  phone: string | null;
  seatingPreference: ReservationInput["seatingPreference"];
  seatingNote: string | null;
  date: string;
  time: string;
  guests: number;
  note: string | null;
  status: ReservationStatus;
  confirmationToken: string;
  createdAt: Date;
  updatedAt: Date;
};
type ReservationSlotDocument = {
  date: string;
  time: string;
  capacity: number;
  bookedGuests: number;
  createdAt: Date;
  updatedAt: Date;
};

function minutes(value: string) {
  const [hours, mins] = value.split(":").map(Number);
  return (hours ?? 0) * 60 + (mins ?? 0);
}

function toTime(value: number) {
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

function daysBetween(start: Date, end: Date) {
  return Math.floor((end.getTime() - start.getTime()) / 86_400_000);
}

function dateAsUtc(date: string) {
  return new Date(`${date}T00:00:00.000Z`);
}

function isValidDate(value: string) {
  const parsed = dateAsUtc(value);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

async function getBookingSettings(): Promise<BookingSettings> {
  const db = await getDb();
  const saved = await db
    .collection<BookingSettings>("restaurant_settings")
    .findOne({ key: "booking" });
  return { ...defaultRestaurantSettings, ...saved };
}

async function reserveCapacity(
  db: Db,
  date: string,
  time: string,
  guests: number,
  capacity: number,
  now: Date,
  session: ClientSession,
) {
  await db
    .collection<ReservationSlotDocument>("reservation_slots")
    .updateOne(
      { date, time },
      { $setOnInsert: { date, time, capacity, bookedGuests: 0, createdAt: now } },
      { upsert: true, session },
    );
  const slot = await db
    .collection<ReservationSlotDocument>("reservation_slots")
    .findOneAndUpdate(
      { date, time, $expr: { $lte: [{ $add: ["$bookedGuests", guests] }, "$capacity"] } },
      { $inc: { bookedGuests: guests }, $set: { updatedAt: now } },
      { returnDocument: "after", session },
    );
  if (!slot) throw new Error("This time is no longer available. Please choose another slot.");
}

function serviceFor(date: string, time: string, settings: BookingSettings) {
  if (!isValidDate(date) || settings.blackoutDates?.includes(date)) return false;
  const timeValue = minutes(time);
  return /^([01]\d|2[0-3]):(00|30)$/.test(time) && timeValue >= 0 && timeValue < 1440;
}

export async function isServiceOpen(date: string, time: string) {
  const settings = await getBookingSettings();
  return serviceFor(date, time, settings);
}

function validateBookingWindow(
  date: string,
  time: string,
  guests: number,
  settings: BookingSettings,
) {
  if (!isValidDate(date)) throw new Error("Please choose a valid date.");
  if (guests < 1 || guests > 20) throw new Error("Choose between 1 and 20 guests.");
  const today = new Date();
  const chosen = dateAsUtc(date);
  const currentDate = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  const daysAhead = daysBetween(currentDate, chosen);
  if (daysAhead < 0 || daysAhead > settings.maxAdvanceDays)
    throw new Error("This date is outside the booking window.");
  if (!serviceFor(date, time, settings))
    throw new Error("That time is not available for online reservations.");
}

export async function getAvailability(date: string, guests: number) {
  const settings = await getBookingSettings();
  if (!isValidDate(date) || guests < 1 || guests > settings.maxPartySizeOnline) return [];
  const db = await getDb();
  const slots = await db
    .collection<ReservationSlotDocument>("reservation_slots")
    .find({ date })
    .toArray();
  const bookedByTime = new Map(slots.map((slot) => [slot.time, slot.bookedGuests]));
  const output: string[] = [];
  for (let value = 0; value < 1440; value += 30) {
    const time = toTime(value);
    if ((bookedByTime.get(time) ?? 0) + guests <= settings.capacity) output.push(time);
  }
  return output;
}

export async function createReservation(input: ReservationInput) {
  const settings = await getBookingSettings();
  validateBookingWindow(input.date, input.time, input.guests, settings);
  const available = await getAvailability(input.date, input.guests);
  if (!available.includes(input.time))
    throw new Error("This time is no longer available. Please choose another slot.");

  const db = await getDb();
  const reservationId = new ObjectId();
  const confirmationToken = randomBytes(24).toString("base64url");
  const now = new Date();
  const session = (await getMongoClient()).startSession();
  try {
    await session.withTransaction(async () => {
      await reserveCapacity(
        db,
        input.date,
        input.time,
        input.guests,
        settings.capacity,
        now,
        session,
      );
      await db.collection<ReservationDocument>("reservations").insertOne(
        {
          _id: reservationId,
          ...input,
          email: input.email.toLowerCase(),
          phone: input.phone || null,
          seatingNote: input.seatingNote || null,
          note: input.note || null,
          status: "pending" as ReservationStatus,
          confirmationToken,
          createdAt: now,
          updatedAt: now,
        },
        { session },
      );
      await db.collection("reservation_events").insertOne(
        {
          reservationId,
          action: "created",
          actor: "guest",
          createdAt: now,
        },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }
  return { id: reservationId.toHexString(), status: "pending", confirmationToken };
}

export async function listReservations(date?: string) {
  await requireStaff();
  const db = await getDb();
  const query = date ? { date } : {};
  const reservations = await db
    .collection<ReservationDocument>("reservations")
    .find(query)
    .sort({ date: 1, time: 1 })
    .limit(500)
    .toArray();
  return reservations.map((item) => ({
    id: item._id.toHexString(),
    name: item.name,
    email: item.email,
    phone: item.phone,
    seatingPreference: item.seatingPreference,
    seatingNote: item.seatingNote,
    date: item.date,
    time: item.time,
    guests: item.guests,
    note: item.note,
    status: item.status,
    createdAt: item.createdAt.toISOString(),
  }));
}

export async function updateReservationStatus(
  reservationId: string,
  status: ReservationStatus,
  note?: string,
) {
  const staff = await requireStaff(["owner", "manager"]);
  if (!ObjectId.isValid(reservationId)) throw new Error("Invalid reservation.");
  const db = await getDb();
  const reservation = await db
    .collection<ReservationDocument>("reservations")
    .findOne({ _id: new ObjectId(reservationId) });
  if (!reservation) throw new Error("Reservation not found.");
  const wasActive = activeStatuses.includes(reservation.status as ReservationStatus);
  const isActive = activeStatuses.includes(status);
  const now = new Date();
  const session = (await getMongoClient()).startSession();
  try {
    await session.withTransaction(async () => {
      if (wasActive && !isActive) {
        await db
          .collection<ReservationSlotDocument>("reservation_slots")
          .updateOne(
            { date: reservation.date, time: reservation.time },
            { $inc: { bookedGuests: -Number(reservation.guests) }, $set: { updatedAt: now } },
            { session },
          );
      }
      if (!wasActive && isActive) {
        const settings = await getBookingSettings();
        await reserveCapacity(
          db,
          reservation.date,
          reservation.time,
          reservation.guests,
          settings.capacity,
          now,
          session,
        );
      }
      await db
        .collection("reservations")
        .updateOne(
          { _id: reservation._id },
          { $set: { status, note: note ?? reservation.note, updatedAt: now } },
          { session },
        );
      await db.collection("reservation_events").insertOne(
        {
          reservationId: reservation._id,
          action: `status:${status}`,
          actor: staff._id,
          createdAt: now,
        },
        { session },
      );
      await db.collection("audit_log").insertOne(
        {
          action: "reservation.status_updated",
          staffId: staff._id,
          subjectId: reservation._id,
          details: { status },
          createdAt: now,
        },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }
  return { ok: true };
}

export async function cancelReservationByToken(token: string) {
  const db = await getDb();
  const reservation = await db
    .collection<ReservationDocument>("reservations")
    .findOne({ confirmationToken: token });
  if (!reservation) throw new Error("Reservation not found.");
  if (!activeStatuses.includes(reservation.status as ReservationStatus)) {
    return { ok: true, status: reservation.status };
  }
  const now = new Date();
  const session = (await getMongoClient()).startSession();
  try {
    await session.withTransaction(async () => {
      await db
        .collection<ReservationSlotDocument>("reservation_slots")
        .updateOne(
          { date: reservation.date, time: reservation.time },
          { $inc: { bookedGuests: -Number(reservation.guests) }, $set: { updatedAt: now } },
          { session },
        );
      await db
        .collection("reservations")
        .updateOne(
          { _id: reservation._id, status: { $in: activeStatuses } },
          { $set: { status: "cancelled_by_guest", updatedAt: now } },
          { session },
        );
      await db.collection("reservation_events").insertOne(
        {
          reservationId: reservation._id,
          action: "cancelled_by_guest",
          actor: "guest",
          createdAt: now,
        },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }
  return { ok: true, status: "cancelled_by_guest" };
}
