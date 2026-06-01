import Link from "next/link";
import type { Outfit } from "@/lib/api";

type Props = {
  currentOutfit: Outfit;
  allOutfits: Outfit[];
};

function scoreSimilarity(a: Outfit, b: Outfit): number {
  let score = 0;
  if (a.occasion === b.occasion) score += 3;
  if (a.category === b.category) score += 3;
  if (a.colorPalette === b.colorPalette) score += 2;
  // Price proximity (within 30%)
  const priceDiff = Math.abs(a.price - b.price) / Math.max(a.price, b.price);
  if (priceDiff < 0.3) score += 1;
  // Same celebrity industry (via name heuristic)
  if (a.celebrityName !== b.celebrityName) score += 0; // different celeb is fine
  return score;
}

export function SimilarOutfits({ currentOutfit, allOutfits }: Props) {
  const similar = allOutfits
    .filter((o) => o.id !== currentOutfit.id)
    .map((o) => ({ outfit: o, score: scoreSimilarity(currentOutfit, o) }))
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ outfit }) => outfit);

  if (similar.length === 0) return null;

  return (
    <div className="mt-10">
      <p className="text-xs uppercase tracking-[0.28em] text-accent">Similar Looks</p>
      <h3 className="mt-3 font-serif text-2xl text-primary">You might also like</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {similar.map((outfit) => (
          <Link key={outfit.id} href={`/outfits/${outfit.id}`}
            className="group flex gap-3 rounded-[20px] border border-black/6 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-luxe">
            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-primary">
              {outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover transition group-hover:scale-105" />}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-accent">{outfit.occasion}</p>
              <p className="mt-1 font-medium text-primary">{outfit.celebrityName}</p>
              <p className="text-sm text-text/60">{outfit.category} · {outfit.movieName}</p>
              <p className="mt-1 text-sm font-medium text-primary">₹{outfit.price.toLocaleString("en-IN")}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
