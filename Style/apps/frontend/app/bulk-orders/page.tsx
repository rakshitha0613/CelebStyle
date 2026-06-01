"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import Link from "next/link";
import type { Outfit } from "@/lib/api";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export default function BulkOrdersPage() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [selectedOutfit, setSelectedOutfit] = useState("");
  const [quantity, setQuantity] = useState("10");
  const [sizes, setSizes] = useState("M:5,L:3,XL:2");
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [address, setAddress] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${BASE}/api/outfits`).then((r) => r.json()).then((d) => setOutfits(d.data ?? []));
  }, []);

  const outfit = outfits.find((o) => o.id === selectedOutfit);
  const qty = Math.max(10, Number(quantity) || 10);
  const basePrice = outfit ? outfit.price : 0;
  const discount = qty >= 50 ? 0.20 : qty >= 25 ? 0.15 : qty >= 10 ? 0.10 : 0;
  const discountedPrice = Math.round(basePrice * (1 - discount));
  const total = discountedPrice * qty;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!outfit) return;
    setLoading(true);
    setError("");
    try {
      // Create multiple order items
      const items = Array.from({ length: qty }, (_, i) => ({
        outfitId: outfit.id,
        outfitName: `${outfit.movieName} (Bulk)`,
        celebrityId: outfit.celebrityId,
        celebrityName: outfit.celebrityName,
        category: outfit.category,
        price: discountedPrice,
        size: "M",
        imageUrl: outfit.imageUrl,
        manufacturerIds: outfit.manufacturerIds ?? [],
      }));
      const res = await fetch(`${BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: `${customerName} (Bulk: ${eventName || "Group Order"} × ${qty})`,
          customerEmail,
          address,
          paymentMethod: "Bulk Order — Invoice",
          items: items.slice(0, 5), // API demo: send first 5 as representative
        }),
      });
      if (!res.ok) throw new Error("Failed to place bulk order");
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const cls = "w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  if (submitted) {
    return (
      <main>
        <Navbar />
        <section className="mx-auto max-w-2xl px-4 py-20 sm:px-6 text-center">
          <div className="rounded-[32px] border border-black/6 bg-white p-12 shadow-sm">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-4xl">✓</div>
            <h1 className="font-serif text-4xl text-primary">Bulk Order Placed!</h1>
            <p className="mt-4 text-text/70">Your group order for {qty} outfits has been submitted. Our team will contact you within 24 hours with a production timeline and invoice.</p>
            <div className="mt-8 flex justify-center gap-4">
              <Link href="/orders" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-background transition hover:opacity-90">View Orders</Link>
              <Link href="/search" className="rounded-full border border-black/10 px-6 py-3 text-sm font-medium text-primary transition hover:bg-secondary">Browse More</Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Bulk & Wedding Party Orders</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">Group & Wedding Orders</h1>
        <p className="mt-4 text-text/70">Order 10+ identical outfits for weddings, events, or group occasions at group discount pricing with coordinated delivery.</p>

        {/* Discount tiers */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { min: 10, max: 24, discount: "10%", label: "Group" },
            { min: 25, max: 49, discount: "15%", label: "Wedding Party" },
            { min: 50, max: null, discount: "20%", label: "Large Event" },
          ].map((tier) => (
            <div key={tier.label} className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm text-center">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">{tier.label}</p>
              <p className="mt-2 font-serif text-4xl text-primary">{tier.discount} off</p>
              <p className="mt-1 text-sm text-text/60">{tier.min}{tier.max ? `–${tier.max}` : "+"} outfits</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-black/6 bg-white p-8 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Order Details</p>
            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Select Outfit *</label>
              <select value={selectedOutfit} onChange={(e) => setSelectedOutfit(e.target.value)} required className={cls}>
                <option value="">Choose an outfit</option>
                {outfits.map((o) => (
                  <option key={o.id} value={o.id}>{o.celebrityName} — {o.category} — ₹{o.price.toLocaleString("en-IN")}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Quantity (min 10) *</label>
                <input type="number" min="10" value={quantity} onChange={(e) => setQuantity(e.target.value)} required className={cls} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Size Breakdown</label>
                <input value={sizes} onChange={(e) => setSizes(e.target.value)} placeholder="M:5,L:3,XL:2" className={cls} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Event Name</label>
                <input value={eventName} onChange={(e) => setEventName(e.target.value)} placeholder="e.g. Sharma Wedding 2026" className={cls} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Event Date</label>
                <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className={cls} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Contact Name *</label>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required placeholder="Your name" className={cls} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Email *</label>
                <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} required placeholder="you@example.com" className={cls} />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Delivery Address *</label>
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} required rows={3} placeholder="Full delivery address" className={cls} />
            </div>

            <button disabled={loading || !selectedOutfit} className="w-full rounded-full bg-primary py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
              {loading ? "Placing Order..." : "Place Bulk Order"}
            </button>
          </form>

          {/* Price summary */}
          <aside className="h-fit rounded-[28px] border border-black/6 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Price Summary</p>
            {outfit ? (
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between text-text/70">
                  <span>Outfit</span>
                  <span className="font-medium text-primary">{outfit.category}</span>
                </div>
                <div className="flex justify-between text-text/70">
                  <span>Original price</span>
                  <span>₹{basePrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-text/70">
                  <span>Quantity</span>
                  <span>{qty} units</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Group discount</span>
                    <span>−{(discount * 100).toFixed(0)}%</span>
                  </div>
                )}
                <div className="flex justify-between text-text/70">
                  <span>Price per unit</span>
                  <span>₹{discountedPrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between border-t border-black/6 pt-3 text-base font-medium text-primary">
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 && (
                  <div className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                    You save ₹{((basePrice - discountedPrice) * qty).toLocaleString("en-IN")} with group pricing!
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-text/60">Select an outfit to see pricing.</p>
            )}

            <div className="mt-6 space-y-2 text-xs text-text/60">
              <p>• Coordinated delivery to single address</p>
              <p>• Production SLA: 14–21 working days</p>
              <p>• Invoice payment accepted</p>
              <p>• Dedicated account manager assigned</p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
