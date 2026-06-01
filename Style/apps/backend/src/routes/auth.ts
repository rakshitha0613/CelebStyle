import crypto from "crypto";
import { Router } from "express";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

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
  return jwt.sign({ id: user.id, email: user.email, role: "user" }, JWT_SECRET, { expiresIn: "7d" });
}

authRouter.post("/register", (req: Request, res: Response) => {
  const { name, email, phone, password } = req.body;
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
  if (userStore.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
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
  userStore.push(user);
  res.status(201).json({ data: { id: user.id, name: user.name, email: user.email, token: signUserToken(user) } });
});

authRouter.post("/login", (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ message: "email and password are required" });
    return;
  }
  const user = userStore.find((u) => u.email === email.toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }
  res.json({ data: { id: user.id, name: user.name, email: user.email, token: signUserToken(user) } });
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
