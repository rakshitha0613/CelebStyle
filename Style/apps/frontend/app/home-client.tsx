"use client";

import Link from "next/link";
import { OutfitCard } from "@/components/outfit-card";
import type { Outfit } from "@/lib/api";

type HomeClientProps = {
  trendingOutfits: Outfit[];
  featuredOutfits: Outfit[];
};

export function HomeClient({ trendingOutfits, featuredOutfits }: HomeClientProps) {
  return (
    <>
      {/* Trending Now */}
      <section className="bg-secondary/30 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.36em] text-accent">Trending Now</p>
              <h2 className="mt-3 font-serif text-4xl text-primary">Most popular this week</h2>
            </div>
            <Link href="/trending" className="hidden shrink-0 text-sm font-medium text-accent underline-offset-4 hover:underline md:block">
              See all trending →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {trendingOutfits.map((outfit) => (
              <OutfitCard key={outfit.id} outfit={outfit} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.36em] text-accent">Featured Looks</p>
            <h2 className="mt-3 font-serif text-4xl text-primary">Celebrity outfit catalogue</h2>
          </div>
          <Link href="/search" className="hidden shrink-0 text-sm font-medium text-accent underline-offset-4 hover:underline md:block">
            Browse all looks →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredOutfits.map((outfit) => (
            <OutfitCard key={outfit.id} outfit={outfit} />
          ))}
        </div>
      </section>
    </>
  );
}
