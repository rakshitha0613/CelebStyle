"use client";

import { useState, useMemo } from "react";
import { OutfitCard } from "@/components/outfit-card";
import type { Outfit, Celebrity } from "@/lib/api";

type SearchClientProps = {
  initialOutfits: Outfit[];
  celebrities: Celebrity[];
  allOccasions: string[];
  allCategories: string[];
  initialFilters: {
    search: string;
    occasion: string;
    category: string;
    celebrityId: string;
    year: string;
  };
};

const PRICE_RANGES = [
  { label: "All prices", min: 0, max: Infinity },
  { label: "Under ₹10,000", min: 0, max: 10000 },
  { label: "₹10,000 – ₹20,000", min: 10000, max: 20000 },
  { label: "₹20,000 – ₹35,000", min: 20000, max: 35000 },
  { label: "Above ₹35,000", min: 35000, max: Infinity },
];

const INDUSTRIES = ["All", "Bollywood", "Tollywood", "Kollywood", "Mollywood", "Sandalwood", "Hollywood"];

export function SearchClient({ initialOutfits, celebrities, allOccasions, allCategories, initialFilters }: SearchClientProps) {
  const [search, setSearch] = useState(initialFilters.search);
  const [occasion, setOccasion] = useState(initialFilters.occasion);
  const [category, setCategory] = useState(initialFilters.category);
  const [celebrityId, setCelebrityId] = useState(initialFilters.celebrityId);
  const [colorPalette, setColorPalette] = useState("");
  const [priceRange, setPriceRange] = useState(0); // index into PRICE_RANGES
  const [industry, setIndustry] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const allColors = [...new Set(initialOutfits.map((o) => o.colorPalette).filter(Boolean))].sort();

  // Filter celebrities by industry
  const filteredCelebs = industry === "All" ? celebrities : celebrities.filter((c) => c.industry === industry);

  const filtered = useMemo(() => {
    let results = [...initialOutfits];
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(
        (o) =>
          o.movieName.toLowerCase().includes(q) ||
          o.category.toLowerCase().includes(q) ||
          o.occasion.toLowerCase().includes(q) ||
          o.description.toLowerCase().includes(q) ||
          o.celebrityName.toLowerCase().includes(q) ||
          o.colorPalette.toLowerCase().includes(q) ||
          (o.characterName || "").toLowerCase().includes(q)
      );
    }
    if (occasion) results = results.filter((o) => o.occasion === occasion);
    if (category) results = results.filter((o) => o.category === category);
    if (celebrityId) results = results.filter((o) => o.celebrityId === celebrityId);
    if (colorPalette) results = results.filter((o) => o.colorPalette === colorPalette);

    // Price filter
    const range = PRICE_RANGES[priceRange];
    if (priceRange > 0) results = results.filter((o) => o.price >= range.min && o.price < range.max);

    // Industry filter (via celebrity)
    if (industry !== "All") {
      const industryIds = new Set(celebrities.filter((c) => c.industry === industry).map((c) => c.id));
      results = results.filter((o) => industryIds.has(o.celebrityId));
    }

    // Sort
    if (sortBy === "price-asc") results.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") results.sort((a, b) => b.price - a.price);
    else if (sortBy === "name") results.sort((a, b) => a.celebrityName.localeCompare(b.celebrityName));

    return results;
  }, [initialOutfits, search, occasion, category, celebrityId, colorPalette, priceRange, industry, sortBy, celebrities]);

  const clearFilters = () => {
    setSearch(""); setOccasion(""); setCategory(""); setCelebrityId("");
    setColorPalette(""); setPriceRange(0); setIndustry("All"); setSortBy("default");
  };

  const handleTagClick = (filterType: "occasion" | "category" | "color", value: string) => {
    if (filterType === "occasion") setOccasion(value);
    if (filterType === "category") setCategory(value);
    if (filterType === "color") setColorPalette(value);
  };

  const activeFilterCount = [search, occasion, category, celebrityId, colorPalette, priceRange > 0 ? "price" : "", industry !== "All" ? industry : ""].filter(Boolean).length;

  const selectCls = "w-full rounded-xl border border-black/10 bg-background px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  return (
    <>
      {/* Filters */}
      <div className="mt-10 rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-[0.32em] text-accent">Filters</p>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="text-sm font-medium text-accent underline-offset-4 hover:underline">
              Clear all ({activeFilterCount})
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Search</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Movie, celebrity, color..."
              className="w-full rounded-xl border border-black/10 bg-background px-4 py-2.5 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Occasion</label>
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className={selectCls}>
              <option value="">All occasions</option>
              {allOccasions.map((occ) => <option key={occ} value={occ}>{occ}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls}>
              <option value="">All categories</option>
              {allCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Industry</label>
            <select value={industry} onChange={(e) => { setIndustry(e.target.value); setCelebrityId(""); }} className={selectCls}>
              {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Celebrity</label>
            <select value={celebrityId} onChange={(e) => setCelebrityId(e.target.value)} className={selectCls}>
              <option value="">All celebrities</option>
              {filteredCelebs.map((celeb) => <option key={celeb.id} value={celeb.id}>{celeb.name}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Budget / Price Range</label>
            <select value={priceRange} onChange={(e) => setPriceRange(Number(e.target.value))} className={selectCls}>
              {PRICE_RANGES.map((r, i) => <option key={i} value={i}>{r.label}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Color Palette</label>
            <select value={colorPalette} onChange={(e) => setColorPalette(e.target.value)} className={selectCls}>
              <option value="">All colors</option>
              {allColors.map((color) => <option key={color} value={color}>{color}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={selectCls}>
              <option value="default">Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Celebrity Name</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-text/60">
          {filtered.length} {filtered.length === 1 ? "look" : "looks"} found
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-[24px] border border-black/6 bg-white p-12 text-center shadow-sm">
          <p className="font-serif text-2xl text-primary">No outfits match your filters</p>
          <p className="mt-2 text-sm text-text/60">Try adjusting your search or clearing filters</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((outfit) => (
            <OutfitCard key={outfit.id} outfit={outfit} onTagClick={handleTagClick} />
          ))}
        </div>
      )}
    </>
  );
}
