"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import Link from "next/link";

type Order = { id: string; customerName: string; status: string; total: number; createdAt: string };

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export default function ReturnsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState("");
  const [reason, setReason] = useState("size_issue");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [returns, setReturns] = useState<{ id: string; orderId: string; reason: string; status: string; refundAmount: number; createdAt: string }[]>([]);

  useEffect(() => {
    fetch(`${BASE}/api/orders`).then((r) => r.json()).then((d) => setOrders(d.data ?? []));
    fetch(`${BASE}/api/returns`).then((r) => r.json()).then((d) => setReturns(d.data ?? []));
  }, []);

  const deliveredOrders = orders.filter((o) => o.status === "delivered");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${BASE}/api/returns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: selectedOrder, reason, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit return");
      setSuccess(`Return request submitted! Reference: ${data.data.id}`);
      setReturns((prev) => [data.data, ...prev]);
      setSelectedOrder("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  const cls = "w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  const statusColor = (s: string) => {
    if (s === "refunded") return "text-green-600 bg-green-50";
    if (s === "approved") return "text-blue-600 bg-blue-50";
    if (s === "rejected") return "text-red-600 bg-red-50";
    return "text-yellow-600 bg-yellow-50";
  };

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Returns & Refunds</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">Return a Purchase</h1>
        <p className="mt-4 text-text/70">Returns accepted within 7 days of delivery for size or quality issues. Refunds processed within 48 hours of approval.</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
          {/* Return form */}
          <div className="rounded-[28px] border border-black/6 bg-white p-8 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Initiate Return</p>

            {deliveredOrders.length === 0 ? (
              <div className="mt-6 text-center">
                <p className="text-sm text-text/60">No delivered orders eligible for return.</p>
                <Link href="/orders" className="mt-4 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-background transition hover:opacity-90">
                  View Orders
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {success && <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>}
                {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Select Order *</label>
                  <select value={selectedOrder} onChange={(e) => setSelectedOrder(e.target.value)} required className={cls}>
                    <option value="">Choose a delivered order</option>
                    {deliveredOrders.map((o) => (
                      <option key={o.id} value={o.id}>#{o.id} — {o.customerName} — ₹{o.total.toLocaleString("en-IN")}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Reason *</label>
                  <select value={reason} onChange={(e) => setReason(e.target.value)} className={cls}>
                    <option value="size_issue">Size Issue — doesn't fit as expected</option>
                    <option value="quality_issue">Quality Issue — fabric or stitching problem</option>
                    <option value="wrong_item">Wrong Item — received different outfit</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Please describe the issue in detail..." className={cls} />
                </div>

                <button disabled={loading} className="w-full rounded-full bg-primary py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
                  {loading ? "Submitting..." : "Submit Return Request"}
                </button>
              </form>
            )}
          </div>

          {/* Return policy + history */}
          <div className="space-y-6">
            <div className="rounded-[28px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Return Policy</p>
              <div className="mt-4 space-y-3 text-sm text-text/70">
                <div className="flex gap-3">
                  <span className="text-accent">✓</span>
                  <span>Returns accepted within <strong className="text-primary">7 days</strong> of delivery</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-accent">✓</span>
                  <span>Eligible for size issues, quality defects, or wrong items</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-accent">✓</span>
                  <span>Refunds processed within <strong className="text-primary">48 hours</strong> of approval</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-accent">✓</span>
                  <span>Full refund to original payment method</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-red-400">✗</span>
                  <span>Custom colour/fabric orders are non-returnable</span>
                </div>
              </div>
            </div>

            {returns.length > 0 && (
              <div className="rounded-[28px] border border-black/6 bg-white p-6 shadow-sm">
                <p className="text-xs uppercase tracking-[0.28em] text-accent">Your Return Requests</p>
                <div className="mt-4 space-y-3">
                  {returns.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-black/6 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-primary">#{r.id}</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(r.status)}`}>{r.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-text/60">Order: {r.orderId}</p>
                      <p className="text-xs text-text/60">Reason: {r.reason.replace("_", " ")}</p>
                      <p className="mt-1 text-xs font-medium text-primary">Refund: ₹{r.refundAmount.toLocaleString("en-IN")}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
