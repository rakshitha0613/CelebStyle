"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { getUser, clearUser, type User, refreshAccessToken } from "@/lib/auth";
import { getWishlist, removeFromWishlist, type WishlistItem } from "@/lib/wishlist";
import { getProfile, updateProfile } from "@/lib/api";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [tab, setTab] = useState<"profile" | "wishlist" | "size">("profile");
  const [sizeForm, setSizeForm] = useState({ chest: "", waist: "", hips: "", height: "", preferredSize: "M" });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    const u = getUser();
    if (!u) { router.push("/auth"); return; }
    setUser(u);
    setWishlist(getWishlist());
    const onWishlist = () => setWishlist(getWishlist());
    window.addEventListener("wishlist-change", onWishlist);
    return () => window.removeEventListener("wishlist-change", onWishlist);
  }, [router]);

  useEffect(() => {
    // Try refreshing token on mount if profile fetch fails due to expired token
    const tryRefresh = async () => {
      if (!user) return;
      try {
        const profile = await getProfile(user.id);
        // If profile fetched, optionally set fields
      } catch (err) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          const profile = await getProfile(user.id);
        } else {
          clearUser();
          router.push('/auth');
        }
      }
    };
    tryRefresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleLogout = () => {
    clearUser();
    router.push("/");
  };

  const handleSaveSize = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile(user.id, { sizeProfile: {
        chest: Number(sizeForm.chest) || undefined,
        waist: Number(sizeForm.waist) || undefined,
        hips: Number(sizeForm.hips) || undefined,
        height: Number(sizeForm.height) || undefined,
        preferredSize: sizeForm.preferredSize,
      } });
      setSaveMsg("Size profile saved ✓");
      setTimeout(() => setSaveMsg(""), 2000);
    } catch {
      setSaveMsg("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const tabCls = (t: string) =>
    `px-5 py-2.5 rounded-full text-sm font-medium transition ${tab === t ? "bg-primary text-background" : "text-text/60 hover:bg-secondary"}`;

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.36em] text-accent">My Account</p>
            <h1 className="mt-3 font-serif text-5xl text-primary">{user.name}</h1>
            <p className="mt-1 text-sm text-text/60">{user.email}</p>
          </div>
          <button onClick={handleLogout} className="rounded-full border border-black/10 px-5 py-2.5 text-sm font-medium text-primary transition hover:bg-secondary">
            Sign Out
          </button>
        </div>

        <div className="mt-8 flex gap-2">
          <button onClick={() => setTab("profile")} className={tabCls("profile")}>Profile</button>
          <button onClick={() => setTab("wishlist")} className={tabCls("wishlist")}>Wishlist ({wishlist.length})</button>
          <button onClick={() => setTab("size")} className={tabCls("size")}>Size Profile</button>
        </div>

        {tab === "profile" && (
          <div className="mt-8 rounded-[28px] border border-black/6 bg-white p-8 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Account Details</p>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between border-b border-black/5 pb-3">
                <span className="text-text/60">Name</span>
                <span className="font-medium text-primary">{user.name}</span>
              </div>
              <div className="flex justify-between border-b border-black/5 pb-3">
                <span className="text-text/60">Email</span>
                <span className="font-medium text-primary">{user.email}</span>
              </div>
              <div className="flex justify-between border-b border-black/5 pb-3">
                <span className="text-text/60">Member since</span>
                <span className="font-medium text-primary">May 2026</span>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/orders" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-background transition hover:opacity-90">
                View Orders
              </Link>
              <Link href="/search" className="rounded-full border border-black/10 px-6 py-3 text-sm font-medium text-primary transition hover:bg-secondary">
                Browse Looks
              </Link>
            </div>
          </div>
        )}

        {tab === "wishlist" && (
          <div className="mt-8">
            {wishlist.length === 0 ? (
              <div className="rounded-[28px] border border-black/6 bg-white p-12 text-center shadow-sm">
                <p className="font-serif text-2xl text-primary">Your wishlist is empty</p>
                <p className="mt-2 text-sm text-text/60">Save looks you love and come back to them anytime.</p>
                <Link href="/search" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-background transition hover:opacity-90">
                  Browse Looks
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {wishlist.map((item) => (
                  <div key={item.outfitId} className="flex gap-4 rounded-[24px] border border-black/6 bg-white p-4 shadow-sm">
                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-primary">
                      {item.imageUrl && <img src={item.imageUrl} alt={item.outfitName} className="h-full w-full object-cover" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs uppercase tracking-[0.24em] text-accent">{item.occasion}</p>
                      <p className="mt-1 font-medium text-primary">{item.outfitName}</p>
                      <p className="text-sm text-text/60">{item.celebrityName}</p>
                      <p className="mt-1 text-sm font-medium text-primary">₹{item.price.toLocaleString("en-IN")}</p>
                      <div className="mt-2 flex gap-3">
                        <Link href={`/outfits/${item.outfitId}`} className="text-xs font-medium text-accent underline-offset-4 hover:underline">View →</Link>
                        <button onClick={() => removeFromWishlist(item.outfitId)} className="text-xs font-medium text-red-500 underline-offset-4 hover:underline">Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "size" && (
          <div className="mt-8 rounded-[28px] border border-black/6 bg-white p-8 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Size Profile</p>
            <p className="mt-2 text-sm text-text/60">Save your measurements for faster checkout and accurate size recommendations.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {(["chest", "waist", "hips", "height"] as const).map((field) => (
                <div key={field}>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">{field} (cm)</label>
                  <input
                    type="number"
                    value={sizeForm[field]}
                    onChange={(e) => setSizeForm({ ...sizeForm, [field]: e.target.value })}
                    placeholder={`e.g. ${field === "height" ? "170" : field === "chest" ? "90" : field === "waist" ? "75" : "95"}`}
                    className="w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary"
                  />
                </div>
              ))}
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Preferred Size</label>
                <select value={sizeForm.preferredSize} onChange={(e) => setSizeForm({ ...sizeForm, preferredSize: e.target.value })} className="w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary">
                  {["XS", "S", "M", "L", "XL", "XXL"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <button onClick={handleSaveSize} disabled={saving} className="mt-6 rounded-full bg-primary px-8 py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
              {saving ? "Saving..." : "Save Size Profile"}
            </button>
            {saveMsg && <p className="mt-3 text-sm text-accent">{saveMsg}</p>}
          </div>
        )}
      </section>
    </main>
  );
}
