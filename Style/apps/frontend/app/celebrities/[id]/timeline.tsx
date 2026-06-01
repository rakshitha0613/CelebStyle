"use client";

import Link from "next/link";
import type { Outfit } from "@/lib/api";

export function CelebrityTimeline({ outfits }: { outfits: Outfit[] }) {
  // Group by year, then by occasion within year
  const withYear = outfits.filter((o) => o.year);
  const noYear = outfits.filter((o) => !o.year);

  const byYear = withYear.reduce<Record<string, Outfit[]>>((acc, o) => {
    const y = o.year!;
    if (!acc[y]) acc[y] = [];
    acc[y].push(o);
    return acc;
  }, {});

  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

  if (outfits.length === 0) return null;

  return (
    <div className="mt-12">
      <p className="text-xs uppercase tracking-[0.36em] text-accent">Fashion Timeline</p>
      <h3 className="mt-3 font-serif text-3xl text-primary">Style evolution by year</h3>

      <div className="mt-6 space-y-8">
        {years.map((year) => (
          <div key={year} className="relative pl-8">
            {/* Year marker */}
            <div className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-background">
              {year.slice(2)}
            </div>
            <div className="absolute left-3 top-7 h-full w-px bg-black/10" />

            <p className="font-serif text-2xl text-primary">{year}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {byYear[year].map((outfit) => (
                <Link key={outfit.id} href={`/outfits/${outfit.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-black/6 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-luxe">
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-primary">
                    {outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-primary">{outfit.category}</p>
                    <p className="text-xs text-text/60">{outfit.occasion} · {outfit.movieName}</p>
                    {outfit.characterName && <p className="text-xs text-accent">as {outfit.characterName}</p>}
                    <p className="text-xs font-medium text-primary">₹{outfit.price.toLocaleString("en-IN")}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        {/* Undated looks */}
        {noYear.length > 0 && (
          <div className="relative pl-8">
            <div className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">?</div>
            <p className="font-serif text-2xl text-primary">Other Looks</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {noYear.map((outfit) => (
                <Link key={outfit.id} href={`/outfits/${outfit.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-black/6 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-luxe">
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-primary">
                    {outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-primary">{outfit.category}</p>
                    <p className="text-xs text-text/60">{outfit.occasion} · {outfit.movieName}</p>
                    <p className="text-xs font-medium text-primary">₹{outfit.price.toLocaleString("en-IN")}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
