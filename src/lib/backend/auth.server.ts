import { compare, hash } from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { getCookie, deleteCookie, setCookie } from "@tanstack/start-server-core";
import { getDb } from "./database.server";
import type { StaffRole } from "./models";
import { findDemoStaff, findDemoStaffById, isDemoMode } from "./demo.server";

const SESSION_COOKIE = "surya_staff_session";
const GUEST_SESSION_COOKIE = "surya_guest_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 8;

type SessionPayload = { sub: string; role: string; version: number };
type StaffDocument = {
  email: string;
  passwordHash: string;
  name: string;
  role: StaffRole;
  active: boolean;
  sessionVersion: number;
  createdAt: Date;
  updatedAt: Date;
};
type GuestDocument = {
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
  active: boolean;
  sessionVersion: number;
  createdAt: Date;
  updatedAt: Date;
};
type DemoGuest = {
  _id: ObjectId;
  email: string;
  password: string;
  name: string;
  phone: string;
  active: boolean;
  sessionVersion: number;
};
const demoGuests: DemoGuest[] = [];

function sessionSecret() {
  const secret = process.env["AUTH_SESSION_SECRET"];
  if (isDemoMode())
    return new TextEncoder().encode("surya-local-demo-secret-only-never-use-in-production");
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SESSION_SECRET must be configured with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

async function signSession(payload: SessionPayload) {
  return new SignJWT({ role: payload.role, version: payload.version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(sessionSecret());
}

async function readSession(): Promise<SessionPayload | null> {
  const token = getCookie(SESSION_COOKIE);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, sessionSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload["role"] !== "string" ||
      typeof payload["version"] !== "number"
    ) {
      return null;
    }
    return { sub: payload.sub, role: payload["role"], version: payload["version"] };
  } catch {
    return null;
  }
}

async function signGuestSession(payload: Omit<SessionPayload, "role">) {
  return new SignJWT({ version: payload.version, account: "guest" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(sessionSecret());
}

async function readGuestSession(): Promise<Omit<SessionPayload, "role"> | null> {
  const token = getCookie(GUEST_SESSION_COOKIE);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, sessionSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload["version"] !== "number" ||
      payload["account"] !== "guest"
    )
      return null;
    return { sub: payload.sub, version: payload["version"] };
  } catch {
    return null;
  }
}

function setGuestCookie(token: string) {
  setCookie(GUEST_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env["NODE_ENV"] === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function loginStaff(email: string, password: string) {
  if (isDemoMode()) {
    const staff = findDemoStaff(email);
    if (!staff || staff.password !== password || !staff.active)
      throw new Error("Invalid email or password.");
    const token = await signSession({
      sub: staff._id.toHexString(),
      role: staff.role,
      version: staff.sessionVersion,
    });
    setCookie(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION_SECONDS,
    });
    return { id: staff._id.toHexString(), name: staff.name, email: staff.email, role: staff.role };
  }
  const db = await getDb();
  const staff = await db
    .collection<StaffDocument>("staff_users")
    .findOne({ email: email.toLowerCase(), active: true });
  if (!staff || !(await compare(password, staff.passwordHash))) {
    throw new Error("Invalid email or password.");
  }
  const token = await signSession({
    sub: staff._id.toHexString(),
    role: String(staff.role),
    version: Number(staff.sessionVersion || 1),
  });
  setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env["NODE_ENV"] === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
  await db.collection("audit_log").insertOne({
    action: "staff.login",
    staffId: staff._id,
    createdAt: new Date(),
  });
  return { id: staff._id.toHexString(), name: staff.name, email: staff.email, role: staff.role };
}

export async function logoutStaff() {
  deleteCookie(SESSION_COOKIE, { httpOnly: true, sameSite: "lax", path: "/" });
  return { ok: true };
}

export async function requireStaff(roles?: readonly string[]) {
  const session = await readSession();
  if (!session || !ObjectId.isValid(session.sub)) throw new Error("Authentication required.");
  if (isDemoMode()) {
    const staff = findDemoStaffById(session.sub);
    if (!staff || !staff.active || staff.sessionVersion !== session.version)
      throw new Error("Session expired.");
    if (roles && !roles.includes(staff.role))
      throw new Error("You do not have permission for this action.");
    return staff;
  }
  const db = await getDb();
  const staff = await db
    .collection<StaffDocument>("staff_users")
    .findOne({ _id: new ObjectId(session.sub), active: true });
  if (!staff || Number(staff.sessionVersion || 1) !== session.version)
    throw new Error("Session expired.");
  if (roles && !roles.includes(staff.role))
    throw new Error("You do not have permission for this action.");
  return staff;
}

export async function getCurrentStaff() {
  try {
    const staff = await requireStaff();
    return { id: staff._id.toHexString(), name: staff.name, email: staff.email, role: staff.role };
  } catch {
    return null;
  }
}

export async function registerGuest(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  const email = input.email.toLowerCase();
  if (isDemoMode()) {
    if (demoGuests.some((guest) => guest.email === email))
      throw new Error("An account already exists for this email.");
    const guest: DemoGuest = {
      _id: new ObjectId(),
      name: input.name,
      email,
      phone: input.phone,
      password: input.password,
      active: true,
      sessionVersion: 1,
    };
    demoGuests.push(guest);
    setGuestCookie(
      await signGuestSession({ sub: guest._id.toHexString(), version: guest.sessionVersion }),
    );
    return { id: guest._id.toHexString(), name: guest.name, email: guest.email };
  }
  const db = await getDb();
  const exists = await db.collection<GuestDocument>("guest_users").findOne({ email });
  if (exists) throw new Error("An account already exists for this email.");
  const now = new Date();
  const result = await db.collection<GuestDocument>("guest_users").insertOne({
    name: input.name,
    email,
    phone: input.phone,
    passwordHash: await hash(input.password, 12),
    active: true,
    sessionVersion: 1,
    createdAt: now,
    updatedAt: now,
  });
  setGuestCookie(await signGuestSession({ sub: result.insertedId.toHexString(), version: 1 }));
  return { id: result.insertedId.toHexString(), name: input.name, email };
}

export async function loginGuest(email: string, password: string) {
  const normalizedEmail = email.toLowerCase();
  if (isDemoMode()) {
    const guest = demoGuests.find((item) => item.email === normalizedEmail && item.active);
    if (!guest || guest.password !== password) throw new Error("Invalid email or password.");
    setGuestCookie(
      await signGuestSession({ sub: guest._id.toHexString(), version: guest.sessionVersion }),
    );
    return { id: guest._id.toHexString(), name: guest.name, email: guest.email };
  }
  const db = await getDb();
  const guest = await db
    .collection<GuestDocument>("guest_users")
    .findOne({ email: normalizedEmail, active: true });
  if (!guest || !(await compare(password, guest.passwordHash)))
    throw new Error("Invalid email or password.");
  setGuestCookie(
    await signGuestSession({ sub: guest._id.toHexString(), version: guest.sessionVersion }),
  );
  return { id: guest._id.toHexString(), name: guest.name, email: guest.email };
}

export async function logoutGuest() {
  deleteCookie(GUEST_SESSION_COOKIE, { httpOnly: true, sameSite: "lax", path: "/" });
  return { ok: true };
}

export async function requireGuest() {
  const session = await readGuestSession();
  if (!session || !ObjectId.isValid(session.sub))
    throw new Error("Please sign in before reserving a table.");
  if (isDemoMode()) {
    const guest = demoGuests.find(
      (item) =>
        item._id.toHexString() === session.sub &&
        item.active &&
        item.sessionVersion === session.version,
    );
    if (!guest) throw new Error("Session expired.");
    return guest;
  }
  const db = await getDb();
  const guest = await db
    .collection<GuestDocument>("guest_users")
    .findOne({ _id: new ObjectId(session.sub), active: true });
  if (!guest || guest.sessionVersion !== session.version) throw new Error("Session expired.");
  return guest;
}

export async function getCurrentGuest() {
  try {
    const guest = await requireGuest();
    return { id: guest._id.toHexString(), name: guest.name, email: guest.email };
  } catch {
    return null;
  }
}

export async function createStaffUser(input: {
  name: string;
  email: string;
  password: string;
  role: Exclude<StaffRole, "owner">;
}) {
  const owner = await requireStaff(["owner"]);
  const db = await getDb();
  const now = new Date();
  const email = input.email.toLowerCase();
  const exists = await db.collection<StaffDocument>("staff_users").findOne({ email });
  if (exists) throw new Error("A staff account already exists for this email.");
  const result = await db.collection<StaffDocument>("staff_users").insertOne({
    name: input.name,
    email,
    passwordHash: await hash(input.password, 12),
    role: input.role,
    active: true,
    sessionVersion: 1,
    createdAt: now,
    updatedAt: now,
  });
  await db.collection("audit_log").insertOne({
    action: "staff.created",
    staffId: owner._id,
    subjectId: result.insertedId,
    details: { role: input.role },
    createdAt: now,
  });
  return { id: result.insertedId.toHexString(), name: input.name, email, role: input.role };
}

export async function listStaffUsers() {
  await requireStaff(["owner"]);
  const db = await getDb();
  const staff = await db
    .collection<StaffDocument>("staff_users")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
  return staff.map((user) => ({
    id: user._id.toHexString(),
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
  }));
}
