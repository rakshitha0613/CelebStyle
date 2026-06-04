"use client";

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  token: string;
};

const USER_KEY = "celebstyle-user";

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function saveUser(user: User) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("auth-change"));
}

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch(`${BASE}/api/auth/refresh`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" } });
    if (!res.ok) return null;
    const body = await res.json();
    const token = body?.data?.token;
    if (!token) return null;
    const existing = getUser();
    if (existing) {
      const updated = { ...existing, token };
      saveUser(updated);
    }
    return token;
  } catch {
    return null;
  }
}

export function clearUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("auth-change"));
}
