"use client";

import { useEffect, useState } from "react";

type ReturnEntry = {
  id: string;
  orderId: string;
  customerName: string;
  reason: string;
  description: string;
  status: string;
  refundAmount: number;
  createdAt: string;
};

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export function ReturnsTab() {
  const [returns, setReturns] = useState<ReturnEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/returns`)
      .then((r) => r.json())
      .then((d) => { setReturns(d.data ?? []); setLoading(false); });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`${BASE}/api/returns/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    setReturns((prev) => prev.map((r) => r.id === id ? data.data : r));
  };

  const statusColor = (s: string) => {
    if (s === "refunded") return "text-green-600 bg-green-50 border-green-200";
    if (s === "approved") return "text-blue-600 bg-blue-50 border-blue-200";
    if (s === "rejected") return "text-red-600 bg-red-50 border-red-200";
    return "text-yellow-600 bg-yellow-50 border-yellow-200";
  };

  if (loading) return <p className="py-8 text-center text-sm text-text/60">Loading returns...</p>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-text/60">{returns.length} return {returns.length === 1 ? "request" : "requests"}</p>
      </div>

      {returns.length === 0 ? (
        <div className="rounded-[24px] border border-black/6 bg-white p-12 text-center shadow-sm">
          <p className="text-sm text-text/60">No return requests yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {returns.map((r) => (
            <div key={r.id} className="rounded-[24px] border border-black/6 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <p className="font-medium text-primary">#{r.id}</p>
                    <span className={`rounded-full border px-3 py-0.5 text-xs font-medium ${statusColor(r.status)}`}>{r.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-text/60">Order: {r.orderId} · {r.customerName}</p>
                  <p className="text-sm text-text/60">Reason: <span className="capitalize">{r.reason.replace("_", " ")}</span></p>
                  {r.description && <p className="mt-1 text-sm text-text/70">{r.description}</p>}
                  <p className="mt-1 text-sm font-medium text-primary">Refund: ₹{r.refundAmount.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-text/40">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                {r.status === "requested" && (
                  <div className="flex gap-2">
                    <button onClick={() => updateStatus(r.id, "approved")} className="rounded-full bg-blue-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700">
                      Approve
                    </button>
                    <button onClick={() => updateStatus(r.id, "rejected")} className="rounded-full border border-red-200 px-4 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50">
                      Reject
                    </button>
                  </div>
                )}
                {r.status === "approved" && (
                  <button onClick={() => updateStatus(r.id, "refunded")} className="rounded-full bg-green-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-green-700">
                    Mark Refunded
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
