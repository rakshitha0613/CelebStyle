import crypto from "crypto";
import { Router } from "express";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../data/prisma.js";

const JWT_SECRET = process.env.JWT_SECRET || "celebstyle-dev-secret";

export type UserEntry = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  sizeProfile?: {
    chest?: number;
    waist?: number;
    hips?: number;
    height?: number;
    preferredSize?: string;
  };
  wishlist: string[];
  createdAt: string;
};

export const userStore: UserEntry[] = [];
export const refreshTokenStore = new Map<string, string>(); // userId -> refreshToken

const useDatabase = process.env.AUTH_DATA_SOURCE === "database" && Boolean(process.env.DATABASE_URL);

async function dbCreateUser(user: UserEntry) {
  return prisma.user.create({ data: { id: user.id, name: user.name, email: user.email, phone: user.phone, passwordHash: user.passwordHash, wishlist: JSON.stringify(user.wishlist || []) } });
}

async function dbFindUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

async function dbFindUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

async function dbSaveRefreshToken(userId: string, token: string) {
  await prisma.refreshToken.create({ data: { token, userId } });
}

async function dbVerifyRefreshToken(token: string) {
  return prisma.refreshToken.findUnique({ where: { token }, include: { user: true } });
}

async function dbRevokeRefreshTokenForUser(userId: string) {
  await prisma.refreshToken.deleteMany({ where: { userId } });
}

export const authRouter = Router();

function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")): string {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return `pbkdf2_sha256$120000$${salt}$${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [algorithm, iterationsRaw, salt, expected] = storedHash.split("$");
  if (algorithm !== "pbkdf2_sha256" || !iterationsRaw || !salt || !expected) return false;
  const actual = crypto.pbkdf2Sync(password, salt, Number(iterationsRaw), 32, "sha256");
  const expectedBuffer = Buffer.from(expected, "hex");
  return expectedBuffer.length === actual.length && crypto.timingSafeEqual(expectedBuffer, actual);
}

function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password);
}

function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function signUserToken(user: UserEntry): string {
  // Short-lived access token; refresh tokens used to obtain new access tokens
  return jwt.sign({ id: user.id, email: user.email, role: "user" }, JWT_SECRET, { expiresIn: "1h" });
}

function signRefreshToken(): string {
  return crypto.randomBytes(48).toString("hex");
}

const RegisterSchema = z.object({ name: z.string().min(1), email: z.string().email(), phone: z.string().optional(), password: z.string().min(8) });

authRouter.post("/register", async (req: Request, res: Response) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid input" });
  const { name, email, phone, password } = parsed.data;
  if (!name || !email || !password) {
    res.status(400).json({ message: "name, email, and password are required" });
    return;
  }
  if (!isEmail(email)) {
    res.status(400).json({ message: "A valid email address is required" });
    return;
  }
  if (!isStrongPassword(password)) {
    res.status(400).json({ message: "Password must be at least 8 characters and include 1 uppercase letter and 1 number" });
    return;
  }
  const existing = userStore.find((u) => u.email.toLowerCase() === email.toLowerCase()) || (useDatabase ? await dbFindUserByEmail(email.toLowerCase()) : null);
  if (existing) {
    res.status(409).json({ message: "Email already registered" });
    return;
  }
  const user: UserEntry = {
    id: `usr-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    phone,
    passwordHash: hashPassword(password),
    wishlist: [],
    createdAt: new Date().toISOString(),
  };
  if (useDatabase) {
    await dbCreateUser(user);
  } else {
    userStore.push(user);
  }
  const accessToken = signUserToken(user);
  const refreshToken = signRefreshToken();
  if (useDatabase) {
    // keep only one active refresh token per user
    await dbRevokeRefreshTokenForUser(user.id);
    await dbSaveRefreshToken(user.id, refreshToken);
  }
  else refreshTokenStore.set(user.id, refreshToken);
  // Set HttpOnly refresh cookie (do not return refresh token in body)
  res.cookie("refreshToken", refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: '/', maxAge: 30 * 24 * 3600 * 1000 });
  res.status(201).json({ data: { id: user.id, name: user.name, email: user.email, token: accessToken } });
});

const LoginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

authRouter.post("/login", async (req: Request, res: Response) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid input" });
  const { email, password } = parsed.data;
  const user = userStore.find((u) => u.email === email.toLowerCase()) || (useDatabase ? await dbFindUserByEmail(email.toLowerCase()) : null);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }
  const accessToken = signUserToken(user);
  const refreshToken = signRefreshToken();
  if (useDatabase) {
    // revoke previous tokens to ensure single active refresh token
    await dbRevokeRefreshTokenForUser(user.id);
    await dbSaveRefreshToken(user.id, refreshToken);
  } else {
    refreshTokenStore.set(user.id, refreshToken);
  }
  res.cookie("refreshToken", refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: '/', maxAge: 30 * 24 * 3600 * 1000 });
  res.json({ data: { id: user.id, name: user.name, email: user.email, token: accessToken } });
});

// Exchange refresh token for a new access token
authRouter.post("/refresh", async (req: Request, res: Response) => {
  const bodyToken = req.body?.refreshToken;
  const cookieToken = req.cookies?.refreshToken;
  const token = bodyToken || cookieToken;
  if (!token) return res.status(400).json({ message: "refresh token required" });
  if (useDatabase) {
    try {
      console.debug("/refresh: tokenInfo", { tokenLength: token.length, tokenPreview: token.slice(0, 40), cookiePresent: Boolean(cookieToken), bodyPresent: Boolean(bodyToken) });
      const found = await dbVerifyRefreshToken(token);
      if (!found || !found.user) return res.status(401).json({ message: "Invalid refresh token" });
      // rotate refresh token: revoke all and create a fresh one for single-session security
      const newRefresh = signRefreshToken();
      await dbRevokeRefreshTokenForUser(found.user.id);
      await dbSaveRefreshToken(found.user.id, newRefresh);
      // set new cookie
      res.cookie("refreshToken", newRefresh, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: '/', maxAge: 30 * 24 * 3600 * 1000 });
      const user = { id: found.user.id, name: found.user.name, email: found.user.email, passwordHash: found.user.passwordHash, wishlist: JSON.parse(found.user.wishlist || "[]"), createdAt: found.user.createdAt.toISOString() } as UserEntry;
      const accessToken = signUserToken(user);
      res.json({ data: { token: accessToken } });
      return;
    } catch (err) {
      console.error("/refresh: dbVerifyRefreshToken error", err);
      return res.status(500).json({ message: "refresh failed" });
    }
  }
  const userId = Array.from(refreshTokenStore.entries()).find(([, t]) => t === token)?.[0];
  if (!userId) return res.status(401).json({ message: "Invalid refresh token" });
  const user = userStore.find((u) => u.id === userId);
  if (!user) return res.status(401).json({ message: "Invalid refresh token" });
  // rotate in-memory refresh token
  const newRefresh = signRefreshToken();
  refreshTokenStore.delete(userId);
  refreshTokenStore.set(userId, newRefresh);
  res.cookie("refreshToken", newRefresh, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: '/', maxAge: 30 * 24 * 3600 * 1000 });
  const accessToken = signUserToken(user);
  res.json({ data: { token: accessToken } });
});

// Logout: revoke refresh token
authRouter.post("/logout", async (req: Request, res: Response) => {
  const { userId } = req.body || {};
  if (useDatabase && userId) await dbRevokeRefreshTokenForUser(userId);
  if (!useDatabase && userId) refreshTokenStore.delete(userId);
  res.clearCookie("refreshToken");
  res.json({ data: { loggedOut: true } });
});

authRouter.get("/profile/:id", (req: Request, res: Response) => {
  const user = userStore.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  const { passwordHash, ...safe } = user;
  res.json({ data: safe });
});

authRouter.put("/profile/:id", (req: Request, res: Response) => {
  const user = userStore.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  if (req.body.sizeProfile) user.sizeProfile = { ...user.sizeProfile, ...req.body.sizeProfile };
  if (req.body.name) user.name = req.body.name;
  if (req.body.phone) user.phone = req.body.phone;
  const { passwordHash, ...safe } = user;
  res.json({ data: safe });
});

authRouter.post("/wishlist/:id", (req: Request, res: Response) => {
  const user = userStore.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  const { outfitId } = req.body;
  if (!outfitId) {
    res.status(400).json({ message: "outfitId required" });
    return;
  }
  const idx = user.wishlist.indexOf(outfitId);
  if (idx === -1) {
    user.wishlist.push(outfitId);
  } else {
    user.wishlist.splice(idx, 1);
  }
  res.json({ data: { wishlist: user.wishlist } });
});
