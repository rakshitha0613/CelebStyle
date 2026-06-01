"use client";

import { useState } from "react";
import { CelebrityCard } from "@/components/celebrity-card";
import type { Celebrity } from "@/lib/api";

const INDUSTRY_LABELS: Record<string, string> = {
  Bollywood: "🎬 Bollywood",
  Tollywood: "🌟 Tollywood",
  Kollywood: "🎭 Kollywood",
  Mollywood: "🌴 Mollywood",
  Sandalwood: "🌾 Sandalwood",
  Hollywood: "🎥 Hollywood",
  Other: "🌐 Other",
};

const INDUSTRY_DESCRIPTIONS: Record<string, string> = {
  Bollywood: "Hindi cinema — Mumbai's iconic film industry",
  Tollywood: "Telugu cinema — Hyderabad's powerhouse industry",
  Kollywood: "Tamil cinema — Chennai's vibrant film world",
  Mollywood: "Malayalam cinema — Kerala's acclaimed film industry",
  Sandalwood: "Kannada cinema — Bengaluru's celebrated film industry",
  Hollywood: "International cinema — global icons",
  Other: "Regional and independent cinema",
};

export function RegionalCelebrities({ celebrities, industries }: { celebrities: Celebrity[]; industries: string[] }) {
  const [activeIndustry, setActiveIndustry] = useState("All");

  const tabs = ["All", ...industries];
  const filtered = activeIndustry === "All"
    ? celebrities
    : celebrities.filter((c) => c.industry === activeIndustry);

  const byIndustry = industries.map((ind) => ({
    industry: ind,
    items: celebrities.filter((c) => c.industry === ind),
  }));

  return (
    <div className="mt-10">
      {/* Industry tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveIndustry(tab)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
              activeIndustry === tab
                ? "bg-primary text-background shadow-sm"
                : "border border-black/10 bg-white text-text/60 hover:bg-secondary hover:text-primary"
            }`}
          >
            {tab === "All" ? `All (${celebrities.length})` : `${INDUSTRY_LABELS[tab] || tab} (${celebrities.filter((c) => c.industry === tab).length})`}
          </button>
        ))}
      </div>

      {/* All tab — show by industry sections */}
      {activeIndustry === "All" ? (
        <div className="mt-10 space-y-16">
          {byIndustry.map(({ industry, items }) => (
            <div key={industry}>
              <div className="mb-6 flex items-center gap-4">
                <div>
                  <h2 className="font-serif text-3xl text-primary">{INDUSTRY_LABELS[industry] || industry}</h2>
                  <p className="mt-1 text-sm text-text/60">{INDUSTRY_DESCRIPTIONS[industry] || ""} · {items.length} celebrities</p>
                </div>
              </div>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {items.map((celebrity) => (
                  <CelebrityCard key={celebrity.id} celebrity={celebrity} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Single industry tab */
        <div className="mt-10">
          <div className="mb-6">
            <h2 className="font-serif text-3xl text-primary">{INDUSTRY_LABELS[activeIndustry] || activeIndustry}</h2>
            <p className="mt-1 text-sm text-text/60">{INDUSTRY_DESCRIPTIONS[activeIndustry] || ""} · {filtered.length} celebrities</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((celebrity) => (
              <CelebrityCard key={celebrity.id} celebrity={celebrity} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
