"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import type { Outfit } from "@/lib/api";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

type TryOnResult = {
  id: string;
  resultImage: string;
  confidence: number;
  processingTime: number;
  metadata: {
    poseDetected: boolean;
    bodySegmented: boolean;
    garmentAligned: boolean;
  };
  workflow: string[];
};

export default function TryOnPage() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  const [compareOutfit, setCompareOutfit] = useState<Outfit | null>(null);
  const [userImage, setUserImage] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [fit, setFit] = useState({ x: 0, y: 8, scale: 78, opacity: 72 });
  const [savedLooks, setSavedLooks] = useState<{ outfitId: string; outfitName: string; imageUrl: string }[]>([]);

  useEffect(() => {
    fetch(`${BASE}/api/outfits`)
      .then((r) => r.json())
      .then((d) => setOutfits(d.data ?? []));
    setSavedLooks(JSON.parse(localStorage.getItem("celebstyle-tryon-history") || "[]"));
  }, []);

  const filtered = outfits.filter((outfit) =>
    !search ||
    outfit.celebrityName.toLowerCase().includes(search.toLowerCase()) ||
    outfit.category.toLowerCase().includes(search.toLowerCase()) ||
    outfit.movieName.toLowerCase().includes(search.toLowerCase())
  );

  const selectedPhoto = result?.resultImage || userImage || photoUrl;

  function chooseFile(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUserImage(String(reader.result || ""));
      setPhotoUrl("");
      setResult(null);
      setError("");
    };
    reader.readAsDataURL(file);
  }

  async function runTryOn() {
    if (!selectedOutfit) return;
    const imageForProcessing = userImage || photoUrl;
    if (!imageForProcessing) {
      setError("Upload a photo or paste a full-body photo URL first.");
      return;
    }

    setProcessing(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${BASE}/api/virtual-tryon/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userImage: imageForProcessing, outfitId: selectedOutfit.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Virtual try-on failed");
      setResult(data);

      const history = JSON.parse(localStorage.getItem("celebstyle-tryon-history") || "[]");
      const next = [
        { outfitId: selectedOutfit.id, outfitName: selectedOutfit.movieName, imageUrl: selectedOutfit.imageUrl },
        ...history.filter((look: { outfitId: string }) => look.outfitId !== selectedOutfit.id),
      ].slice(0, 10);
      localStorage.setItem("celebstyle-tryon-history", JSON.stringify(next));
      setSavedLooks(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Virtual try-on failed");
    } finally {
      setProcessing(false);
    }
  }

  function TryOnPreview({ outfit, label }: { outfit: Outfit; label: string }) {
    return (
      <div>
        <p className="mb-3 text-xs uppercase tracking-[0.24em] text-accent">{label}</p>
        <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[#1f1b17]">
          {selectedPhoto ? (
            <>
              <img src={selectedPhoto} alt="Your try-on photo" className="absolute inset-0 h-full w-full object-cover" />
              <div
                className="absolute left-1/2 top-[38%] aspect-[3/4] w-[72%] overflow-hidden rounded-[28px] shadow-2xl ring-1 ring-white/20"
                style={{
                  opacity: fit.opacity / 100,
                  transform: `translate(calc(-50% + ${fit.x}px), ${fit.y}px) scale(${fit.scale / 100})`,
                  transformOrigin: "center top",
                  clipPath: "polygon(18% 0%, 82% 0%, 96% 45%, 82% 100%, 18% 100%, 4% 45%)",
                }}
              >
                <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover object-top" />
              </div>
              <div className="pointer-events-none absolute inset-x-[20%] top-[29%] h-px bg-white/50" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/65 to-transparent p-4">
                <p className="text-xs text-white/85">Fit preview - adjust shoulder line, scale, and placement</p>
              </div>
            </>
          ) : (
            outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="mt-3">
          <p className="font-medium text-primary">{outfit.category}</p>
          <p className="text-sm text-text/60">{outfit.celebrityName} / {outfit.movieName}</p>
          <p className="mt-1 font-medium text-primary">Rs. {outfit.price.toLocaleString("en-IN")}</p>
        </div>
      </div>
    );
  }

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Virtual Try-On</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">See How It Looks On You</h1>
        <p className="mt-4 text-text/70">Upload a full-body photo, run backend validation, and preview a celebrity-inspired outfit overlay before buying.</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[340px_1fr]">
          <div className="space-y-4">
            <div className="border border-black/6 bg-white p-5 shadow-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Select Outfit</p>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search outfits..."
                className="mt-3 w-full rounded-xl border border-black/10 bg-background px-4 py-2.5 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none"
              />
              <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                {filtered.slice(0, 20).map((outfit) => (
                  <button
                    key={outfit.id}
                    onClick={() => { setSelectedOutfit(outfit); setResult(null); }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${selectedOutfit?.id === outfit.id ? "border-accent bg-accent/5" : "border-black/6 hover:bg-secondary/40"}`}
                  >
                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-primary">
                      {outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary">{outfit.category}</p>
                      <p className="text-xs text-text/60">{outfit.celebrityName}</p>
                      <p className="text-xs text-primary">Rs. {outfit.price.toLocaleString("en-IN")}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedOutfit && (
              <div className="border border-black/6 bg-white p-5 shadow-sm">
                <label className="flex cursor-pointer items-center gap-3 text-sm text-text/70">
                  <input type="checkbox" checked={compareMode} onChange={(event) => setCompareMode(event.target.checked)} className="h-4 w-4 accent-accent" />
                  Compare two outfits side by side
                </label>
                {compareMode && (
                  <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
                    {filtered.filter((outfit) => outfit.id !== selectedOutfit.id).slice(0, 10).map((outfit) => (
                      <button key={outfit.id} onClick={() => setCompareOutfit(outfit)} className="flex w-full items-center gap-3 rounded-2xl border border-black/6 p-2 text-left transition hover:bg-secondary/40">
                        <div className="h-10 w-8 shrink-0 overflow-hidden rounded-lg bg-primary">
                          {outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover" />}
                        </div>
                        <p className="text-xs font-medium text-primary">{outfit.category} - {outfit.celebrityName}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {savedLooks.length > 0 && (
              <div className="border border-black/6 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-[0.28em] text-accent">Try-On History</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {savedLooks.map((look) => (
                    <div key={look.outfitId} className="h-12 w-10 overflow-hidden rounded-xl bg-primary">
                      {look.imageUrl && <img src={look.imageUrl} alt={look.outfitName} className="h-full w-full object-cover" />}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Your Photo</p>
              <p className="mt-1 text-sm text-text/60">Upload a full-body image for backend validation, or paste an image URL for quick preview.</p>
              <input type="file" accept="image/*" onChange={(event) => chooseFile(event.target.files?.[0])} className="mt-3 w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary file:mr-4 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:text-background" />
              <input value={photoUrl} onChange={(event) => { setPhotoUrl(event.target.value); setUserImage(""); setResult(null); setError(""); }} placeholder="https://... full-body photo URL" className="mt-3 w-full rounded-xl border border-black/10 bg-background px-4 py-3 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none" />
              {selectedPhoto && <img src={selectedPhoto} alt="Your uploaded try-on photo" className="mt-4 h-24 w-20 rounded-xl object-cover" />}
              {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            </div>

            {selectedOutfit ? (
              <div className="border border-black/6 bg-white p-6 shadow-sm">
                <div className={`grid gap-4 ${compareMode && compareOutfit ? "grid-cols-2" : "grid-cols-1"}`}>
                  <TryOnPreview outfit={selectedOutfit} label={compareMode ? "Outfit 1" : "Selected Outfit"} />
                  {compareMode && compareOutfit && <TryOnPreview outfit={compareOutfit} label="Outfit 2" />}
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button onClick={runTryOn} disabled={processing} className="flex-1 rounded-full bg-primary py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
                    {processing ? "Processing..." : result ? "Recalculate Preview" : "Start Try-On Preview"}
                  </button>
                  <Link href={`/outfits/${selectedOutfit.id}`} className="flex-1 rounded-full border border-black/10 py-3 text-center text-sm font-medium text-primary transition hover:bg-secondary">
                    Buy This Look
                  </Link>
                </div>

                {result && (
                  <div className="mt-4 rounded-2xl bg-secondary/60 p-4 text-sm text-text/70">
                    <p className="font-medium text-primary">Preview prepared in {result.processingTime} ms. This build uses manual fit controls, not a full AI garment-warping model.</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      <span>Image: {result.metadata.poseDetected ? "validated" : "not validated"}</span>
                      <span>Body area: manual fit</span>
                      <span>Garment: adjustable layer</span>
                    </div>
                    <ol className="mt-3 space-y-1 text-xs">
                      {result.workflow.map((step, index) => <li key={step}>{index + 1}. {step}</li>)}
                    </ol>
                  </div>
                )}

                {selectedPhoto && (
                  <div className="mt-4 grid gap-4 rounded-2xl border border-black/6 bg-white p-4 text-sm text-primary sm:grid-cols-2">
                    <label>
                      Horizontal fit
                      <input type="range" min="-90" max="90" value={fit.x} onChange={(event) => setFit({ ...fit, x: Number(event.target.value) })} className="mt-2 w-full accent-accent" />
                    </label>
                    <label>
                      Vertical fit
                      <input type="range" min="-80" max="150" value={fit.y} onChange={(event) => setFit({ ...fit, y: Number(event.target.value) })} className="mt-2 w-full accent-accent" />
                    </label>
                    <label>
                      Garment scale
                      <input type="range" min="45" max="135" value={fit.scale} onChange={(event) => setFit({ ...fit, scale: Number(event.target.value) })} className="mt-2 w-full accent-accent" />
                    </label>
                    <label>
                      Garment opacity
                      <input type="range" min="35" max="100" value={fit.opacity} onChange={(event) => setFit({ ...fit, opacity: Number(event.target.value) })} className="mt-2 w-full accent-accent" />
                    </label>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-black/6 bg-white p-12 text-center shadow-sm">
                <p className="font-serif text-2xl text-primary">Select an outfit to try on</p>
                <p className="mt-2 text-sm text-text/60">Choose from the outfit list on the left to start your virtual try-on.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
