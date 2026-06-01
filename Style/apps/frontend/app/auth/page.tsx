"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { saveUser } from "@/lib/auth";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email, password } : { name, email, phone, password };
      const res = await fetch(`${BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Authentication failed");
      saveUser(data.data);
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const cls = "w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-md px-4 py-20 sm:px-6">
        <div className="rounded-[32px] border border-black/6 bg-white p-8 shadow-sm">
          <p className="text-xs uppercase tracking-[0.36em] text-accent">Account</p>
          <h1 className="mt-3 font-serif text-4xl text-primary">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="mt-2 text-sm text-text/60">
            {mode === "login" ? "Sign in to access your wishlist, orders, and size profile." : "Join CelebStyle to save looks, track orders, and get personalised recommendations."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Full Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" className={cls} />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Phone (optional)</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className={cls} />
                </div>
              </>
            )}
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className={cls} />
            </div>
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className={cls} />
            </div>
            <button disabled={loading} className="w-full rounded-full bg-primary py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-text/60">
            {mode === "login" ? (
              <>Don&apos;t have an account?{" "}
                <button onClick={() => { setMode("register"); setError(""); }} className="font-medium text-accent underline-offset-4 hover:underline">Register</button>
              </>
            ) : (
              <>Already have an account?{" "}
                <button onClick={() => { setMode("login"); setError(""); }} className="font-medium text-accent underline-offset-4 hover:underline">Sign In</button>
              </>
            )}
          </div>

          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-text/40 underline-offset-4 hover:underline">Continue as guest</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
