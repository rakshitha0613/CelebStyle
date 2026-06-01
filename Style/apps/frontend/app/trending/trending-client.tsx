"use client";

import Link from "next/link";
import { OutfitCard } from "@/components/outfit-card";
import type { Outfit, Celebrity } from "@/lib/api";

type TrendingClientProps = {
  trending: Outfit[];
  topOccasions: [string, number][];
  topCelebs: Celebrity[];
  celebCount: Record<string, number>;
};

const FESTIVAL_CALENDAR = [
  { name: "Diwali", date: "Oct 20", daysAway: 154, occasion: "Festival", emoji: "🪔", suggestion: "Shop celebrity chaniya cholis and kurta sets" },
  { name: "Eid", date: "Mar 31", daysAway: 316, occasion: "Festival", emoji: "🌙", suggestion: "Browse sherwani and anarkali collections" },
  { name: "Navratri", date: "Sep 22", daysAway: 126, occasion: "Festival", emoji: "💃", suggestion: "Explore lehenga and garba wear" },
  { name: "Wedding Season", date: "Nov–Feb", daysAway: 185, occasion: "Wedding", emoji: "💍", suggestion: "Discover bridal and baraat looks" },
  { name: "Christmas", date: "Dec 25", daysAway: 220, occasion: "Party", emoji: "🎄", suggestion: "Shop gowns and party wear" },
  { name: "New Year", date: "Jan 1", daysAway: 227, occasion: "Party", emoji: "🎆", suggestion: "Find your perfect party look" },
];

export function TrendingClient({ trending, topOccasions, topCelebs, celebCount }: TrendingClientProps) {
  return (
    <>
      {/* Calendar-driven suggestions */}
      <div className="mt-12">
        <p className="text-xs uppercase tracking-[0.32em] text-accent">Upcoming Occasions</p>
        <h2 className="mt-3 font-serif text-3xl text-primary">Calendar-Driven Fashion</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {FESTIVAL_CALENDAR.map((festival) => (
            <Link
              key={festival.name}
              href={`/search?occasion=${encodeURIComponent(festival.occasion)}`}
              className="group rounded-[24px] border border-black/6 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-luxe"
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl">{festival.emoji}</span>
                <div>
                  <p className="font-medium text-primary">{festival.name}</p>
                  <p className="text-xs text-text/60">{festival.date} · {festival.daysAway} days away</p>
                  <p className="mt-2 text-sm text-text/70">{festival.suggestion}</p>
                  <p className="mt-2 text-xs font-medium text-accent group-hover:underline">Shop {festival.occasion} looks →</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Top occasions */}
      <div className="mt-14">
        <p className="text-xs uppercase tracking-[0.32em] text-accent">Browse by Occasion</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {topOccasions.map(([occasion, count]) => (
            <Link
              key={occasion}
              href={`/search?occasion=${encodeURIComponent(occasion)}`}
              className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-medium text-primary shadow-sm transition hover:bg-primary hover:text-background"
            >
              {occasion} <span className="ml-1 text-xs text-text/50">({count})</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Trending outfits */}
      <div className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-accent">Trending Looks</p>
            <h2 className="mt-3 font-serif text-3xl text-primary">Most popular this week</h2>
          </div>
          <Link href="/search" className="text-sm font-medium text-accent underline-offset-4 hover:underline">View all →</Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {trending.map((outfit) => (
            <OutfitCard key={outfit.id} outfit={outfit} />
          ))}
        </div>
      </div>

      {/* Top celebrities */}
      <div className="mt-14">
        <p className="text-xs uppercase tracking-[0.32em] text-accent">Most Followed</p>
        <h2 className="mt-3 font-serif text-3xl text-primary">Top celebrities by looks</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {topCelebs.map((celeb) => (
            <Link key={celeb.id} href={`/celebrities/${celeb.id}`} className="flex items-center gap-4 rounded-[24px] border border-black/6 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-luxe">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-primary">
                {celeb.profileImage && <img src={celeb.profileImage} alt={celeb.name} className="h-full w-full object-cover" />}
              </div>
              <div>
                <p className="font-medium text-primary">{celeb.name}</p>
                <p className="text-xs text-text/60">{celeb.industry}</p>
                <p className="mt-1 text-xs text-accent">{celebCount[celeb.id]} looks catalogued</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
