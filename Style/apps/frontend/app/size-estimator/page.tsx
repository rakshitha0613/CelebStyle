"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import Link from "next/link";

type SizeResult = {
  recommendedSize: string;
  confidence: string;
  notes: string;
  breakdown: { measurement: string; value: string; sizeRange: string }[];
};

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

function estimateSize(chest: number, waist: number, hips: number, height: number, category: string): SizeResult {
  // Size chart logic based on standard Indian garment sizing
  let sizeIndex = 2; // default M
  const breakdown = [];

  if (chest) {
    let cs = 2;
    if (chest < 76) cs = 0;
    else if (chest < 81) cs = 1;
    else if (chest < 86) cs = 2;
    else if (chest < 91) cs = 3;
    else if (chest < 96) cs = 4;
    else cs = 5;
    sizeIndex = Math.max(sizeIndex, cs);
    breakdown.push({ measurement: "Chest", value: `${chest} cm`, sizeRange: SIZES[cs] });
  }
  if (waist) {
    let ws = 2;
    if (waist < 61) ws = 0;
    else if (waist < 66) ws = 1;
    else if (waist < 71) ws = 2;
    else if (waist < 76) ws = 3;
    else if (waist < 81) ws = 4;
    else ws = 5;
    sizeIndex = Math.max(sizeIndex, ws);
    breakdown.push({ measurement: "Waist", value: `${waist} cm`, sizeRange: SIZES[ws] });
  }
  if (hips) {
    let hs = 2;
    if (hips < 81) hs = 0;
    else if (hips < 86) hs = 1;
    else if (hips < 91) hs = 2;
    else if (hips < 96) hs = 3;
    else if (hips < 101) hs = 4;
    else hs = 5;
    sizeIndex = Math.max(sizeIndex, hs);
    breakdown.push({ measurement: "Hips", value: `${hips} cm`, sizeRange: SIZES[hs] });
  }
  if (height) {
    breakdown.push({ measurement: "Height", value: `${height} cm`, sizeRange: height < 155 ? "XS–S" : height < 165 ? "S–M" : height < 175 ? "M–L" : "L–XL" });
  }

  const categoryNotes: Record<string, string> = {
    Saree: "Sarees are one-size draped garments. Blouse sizing follows chest measurement.",
    Lehenga: "Lehengas run slightly small — consider sizing up if between sizes.",
    Sherwani: "Sherwanis are tailored — chest measurement is most critical.",
    Gown: "Gowns follow bust and hip measurements. Size up for comfort.",
    Kurta: "Kurtas run true to size. Chest measurement is primary.",
    "Kurta Set": "Kurta sets run true to size. Chest measurement is primary.",
    Suit: "Suits are tailored — chest and shoulder measurements are critical.",
    Blazer: "Blazers follow chest measurement. Size up for layering.",
    default: "Standard sizing applies. When in doubt, size up for comfort."
  };

  return {
    recommendedSize: SIZES[Math.min(sizeIndex, 5)],
    confidence: breakdown.length >= 3 ? "High" : breakdown.length === 2 ? "Medium" : "Low",
    notes: categoryNotes[category] || categoryNotes.default,
    breakdown,
  };
}

export default function SizeEstimatorPage() {
  const [chest, setChest] = useState("");
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");
  const [height, setHeight] = useState("");
  const [category, setCategory] = useState("Kurta Set");
  const [result, setResult] = useState<SizeResult | null>(null);
  const [saved, setSaved] = useState(false);

  const CATEGORIES = ["Saree", "Lehenga", "Gown", "Kurta", "Kurta Set", "Sherwani", "Suit", "Blazer", "Tuxedo", "Western", "Evening Dress"];

  const handleEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    const r = estimateSize(Number(chest), Number(waist), Number(hips), Number(height), category);
    setResult(r);
    setSaved(false);
  };

  const handleSave = () => {
    if (!result) return;
    const profile = { chest, waist, hips, height, preferredSize: result.recommendedSize, savedAt: new Date().toISOString() };
    localStorage.setItem("celebstyle-size-profile", JSON.stringify(profile));
    setSaved(true);
  };

  const cls = "w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">AI Size Estimator</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">Find Your Perfect Size</h1>
        <p className="mt-4 text-text/70">Enter your measurements and we'll recommend the right size for any garment type. Reduces returns and ensures a perfect fit.</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
          {/* Input form */}
          <form onSubmit={handleEstimate} className="rounded-[28px] border border-black/6 bg-white p-8 shadow-sm space-y-5">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Your Measurements</p>

            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Garment Type</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={cls}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Chest (cm)</label>
                <input type="number" value={chest} onChange={(e) => setChest(e.target.value)} placeholder="e.g. 88" className={cls} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Waist (cm)</label>
                <input type="number" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="e.g. 72" className={cls} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Hips (cm)</label>
                <input type="number" value={hips} onChange={(e) => setHips(e.target.value)} placeholder="e.g. 94" className={cls} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Height (cm)</label>
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="e.g. 165" className={cls} />
              </div>
            </div>

            <button type="submit" className="w-full rounded-full bg-primary py-3 text-sm font-medium text-background transition hover:opacity-90">
              Estimate My Size
            </button>

            <div className="rounded-xl bg-secondary/40 p-4 text-xs text-text/60 space-y-1">
              <p className="font-medium text-primary">How to measure:</p>
              <p>• <strong>Chest:</strong> Measure around the fullest part of your chest</p>
              <p>• <strong>Waist:</strong> Measure around your natural waistline</p>
              <p>• <strong>Hips:</strong> Measure around the fullest part of your hips</p>
              <p>• <strong>Height:</strong> Stand straight and measure from head to toe</p>
            </div>
          </form>

          {/* Result */}
          <div className="space-y-6">
            {result ? (
              <>
                <div className="rounded-[28px] border border-black/6 bg-white p-8 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.28em] text-accent">Recommended Size</p>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-background">
                      {result.recommendedSize}
                    </div>
                    <div>
                      <p className="font-medium text-primary">Size {result.recommendedSize}</p>
                      <p className="text-sm text-text/60">Confidence: <span className={result.confidence === "High" ? "text-green-600" : result.confidence === "Medium" ? "text-yellow-600" : "text-red-500"}>{result.confidence}</span></p>
                      <p className="text-sm text-text/60">For: {category}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-text/70 rounded-xl bg-secondary/40 p-3">{result.notes}</p>
                </div>

                {result.breakdown.length > 0 && (
                  <div className="rounded-[28px] border border-black/6 bg-white p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.28em] text-accent">Measurement Breakdown</p>
                    <div className="mt-4 space-y-3">
                      {result.breakdown.map((b) => (
                        <div key={b.measurement} className="flex items-center justify-between rounded-xl bg-secondary/30 px-4 py-3 text-sm">
                          <span className="text-text/60">{b.measurement}</span>
                          <span className="font-medium text-primary">{b.value}</span>
                          <span className="rounded-full bg-primary px-3 py-1 text-xs text-background">{b.sizeRange}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={handleSave} className="flex-1 rounded-full bg-primary py-3 text-sm font-medium text-background transition hover:opacity-90">
                    {saved ? "Saved ✓" : "Save to Profile"}
                  </button>
                  <Link href="/search" className="flex-1 rounded-full border border-black/10 py-3 text-center text-sm font-medium text-primary transition hover:bg-secondary">
                    Shop Now
                  </Link>
                </div>
              </>
            ) : (
              <div className="rounded-[28px] border border-black/6 bg-white p-8 shadow-sm text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-3xl">📏</div>
                <p className="font-serif text-2xl text-primary">Enter your measurements</p>
                <p className="mt-2 text-sm text-text/60">Fill in at least one measurement to get a size recommendation.</p>
              </div>
            )}

            {/* Size chart reference */}
            <div className="rounded-[28px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Size Chart Reference</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-black/6">
                      <th className="pb-2 text-left font-medium text-text/60">Size</th>
                      <th className="pb-2 text-left font-medium text-text/60">Chest</th>
                      <th className="pb-2 text-left font-medium text-text/60">Waist</th>
                      <th className="pb-2 text-left font-medium text-text/60">Hips</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/4">
                    {[
                      { size: "XS", chest: "< 76", waist: "< 61", hips: "< 81" },
                      { size: "S", chest: "76–80", waist: "61–65", hips: "81–85" },
                      { size: "M", chest: "81–85", waist: "66–70", hips: "86–90" },
                      { size: "L", chest: "86–90", waist: "71–75", hips: "91–95" },
                      { size: "XL", chest: "91–95", waist: "76–80", hips: "96–100" },
                      { size: "XXL", chest: "96+", waist: "81+", hips: "101+" },
                    ].map((row) => (
                      <tr key={row.size} className={`${result?.recommendedSize === row.size ? "bg-accent/10 font-medium" : ""}`}>
                        <td className="py-2 font-medium text-primary">{row.size}</td>
                        <td className="py-2 text-text/70">{row.chest} cm</td>
                        <td className="py-2 text-text/70">{row.waist} cm</td>
                        <td className="py-2 text-text/70">{row.hips} cm</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
