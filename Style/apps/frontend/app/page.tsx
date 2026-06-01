import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { CelebrityCard } from "@/components/celebrity-card";
import { getCelebrities, getOutfits } from "@/lib/api";
import Link from "next/link";
import { HomeClient } from "./home-client";

export default async function HomePage() {
  const [celebrities, outfits] = await Promise.all([getCelebrities(), getOutfits()]);
  const featured = celebrities.slice(0, 6);
  const featuredOutfits = outfits.slice(0, 6);
  const trendingOutfits = [...outfits].sort((a, b) => b.price - a.price).slice(0, 3);

  // Calendar suggestion
  const upcomingFestivals = [
    { name: "Navratri", emoji: "💃", occasion: "Festival", daysAway: 126 },
    { name: "Diwali", emoji: "🪔", occasion: "Festival", daysAway: 154 },
    { name: "Wedding Season", emoji: "💍", occasion: "Wedding", daysAway: 185 },
  ];

  return (
    <main>
      <Navbar />
      <Hero />

      {/* Calendar-driven suggestions */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Coming Up</p>
        <h2 className="mt-3 font-serif text-4xl text-primary">Dress for the occasion</h2>
        <div className="mt-6 flex flex-wrap gap-4">
          {upcomingFestivals.map((f) => (
            <Link key={f.name} href={`/search?occasion=${encodeURIComponent(f.occasion)}`}
              className="flex items-center gap-3 rounded-full border border-black/10 bg-white px-5 py-3 shadow-sm transition hover:bg-primary hover:text-background hover:border-primary">
              <span className="text-xl">{f.emoji}</span>
              <div>
                <p className="text-sm font-medium">{f.name}</p>
                <p className="text-xs opacity-60">{f.daysAway} days away</p>
              </div>
            </Link>
          ))}
          <Link href="/trending" className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-5 py-3 text-sm font-medium text-accent transition hover:bg-accent hover:text-white">
            View all trending →
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.36em] text-accent">Trending Celebrities</p>
            <h2 className="mt-3 font-serif text-4xl text-primary">Cinematic icons curated for browsing</h2>
          </div>
          <Link href="/celebrities" className="hidden shrink-0 text-sm font-medium text-accent underline-offset-4 hover:underline md:block">
            View all {celebrities.length} →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featured.map((celebrity) => (
            <CelebrityCard key={celebrity.id} celebrity={celebrity} />
          ))}
        </div>
      </section>

      {/* Trending Now and Featured Looks moved to HomeClient */}
      <HomeClient trendingOutfits={trendingOutfits} featuredOutfits={featuredOutfits} />

      {/* Feature highlights */}
      <section className="border-t border-black/5 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: "👗", title: "Virtual Try-On", desc: "See how outfits look on you before buying", href: "/try-on" },
              { icon: "📏", title: "Size Estimator", desc: "AI-powered size recommendations", href: "/size-estimator" },
              { icon: "📸", title: "Community Board", desc: "See how fans wear their looks", href: "/community" },
              { icon: "🎬", title: "Movie Browser", desc: "Find costumes from your favourite films", href: "/movies" },
            ].map((feature) => (
              <Link key={feature.title} href={feature.href} className="group rounded-[24px] border border-black/6 bg-background p-6 transition hover:-translate-y-0.5 hover:shadow-luxe">
                <span className="text-3xl">{feature.icon}</span>
                <h3 className="mt-3 font-medium text-primary">{feature.title}</h3>
                <p className="mt-1 text-sm text-text/60">{feature.desc}</p>
                <p className="mt-3 text-xs font-medium text-accent group-hover:underline">Explore →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
