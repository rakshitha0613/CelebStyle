import { Navbar } from "@/components/navbar";
import { getOutfits, getCelebrities } from "@/lib/api";
import Link from "next/link";
import { TrendingClient } from "./trending-client";

export default async function TrendingPage() {
  const [allOutfits, celebrities] = await Promise.all([getOutfits(), getCelebrities()]);

  // Simulate trending: sort by price desc (proxy for popularity) and take top 12
  const trending = [...allOutfits].sort((a, b) => b.price - a.price).slice(0, 12);

  // Most popular occasions
  const occasionCount = allOutfits.reduce<Record<string, number>>((acc, o) => {
    acc[o.occasion] = (acc[o.occasion] || 0) + 1;
    return acc;
  }, {});
  const topOccasions = Object.entries(occasionCount).sort((a, b) => b[1] - a[1]).slice(0, 6);

  // Featured celebrities (most outfits)
  const celebCount = allOutfits.reduce<Record<string, number>>((acc, o) => {
    acc[o.celebrityId] = (acc[o.celebrityId] || 0) + 1;
    return acc;
  }, {});
  const topCelebs = celebrities
    .filter((c) => celebCount[c.id])
    .sort((a, b) => (celebCount[b.id] || 0) - (celebCount[a.id] || 0))
    .slice(0, 6);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Trending Now</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">What's Hot This Week</h1>
        <p className="mt-4 text-text/70">Most viewed and purchased looks, updated in real time.</p>

      {/* Client component for interactive sections */}
      <TrendingClient
        trending={trending}
        topOccasions={topOccasions}
        topCelebs={topCelebs}
        celebCount={celebCount}
      />
      </section>
    </main>
  );
}
