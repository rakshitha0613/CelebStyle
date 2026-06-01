import { notFound } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { SimilarOutfits } from "@/components/similar-outfits";
import { getManufacturers, getOutfit, getOutfits } from "@/lib/api";

type OutfitDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OutfitDetailPage({ params }: OutfitDetailPageProps) {
  const { id } = await params;
  const [outfit, manufacturers, allOutfits] = await Promise.all([getOutfit(id), getManufacturers(), getOutfits()]);

  if (!outfit) notFound();

  const linkedManufacturers = (outfit.manufacturerIds || [])
    .map((manufacturerId) => manufacturers.find((m) => m.id === manufacturerId))
    .filter(Boolean);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <Link href="/search" className="text-sm font-medium text-accent underline-offset-4 hover:underline">
              ← Back to looks
            </Link>
            <div className="overflow-hidden rounded-[32px] border border-black/6 bg-white shadow-sm">
              <div className="aspect-[4/5] bg-primary">
                {outfit.imageUrl && (
                  <img src={outfit.imageUrl} alt={`${outfit.celebrityName} ${outfit.category}`} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-accent">{outfit.occasion}</p>
                    <h1 className="mt-2 font-serif text-4xl text-primary">{outfit.category}</h1>
                    <p className="mt-1 text-sm text-text/60">{outfit.celebrityName}</p>
                  </div>
                  <p className="text-2xl font-medium text-primary">₹{outfit.price.toLocaleString("en-IN")}</p>
                </div>
                <p className="text-base leading-7 text-text/75">{outfit.description}</p>
                <div className="flex flex-wrap gap-2 text-sm">
                  <span className="rounded-full bg-secondary px-4 py-2 text-primary">Movie: {outfit.movieName}</span>
                  {outfit.characterName && <span className="rounded-full bg-secondary px-4 py-2 text-primary">Character: {outfit.characterName}</span>}
                  {outfit.year && <span className="rounded-full bg-secondary px-4 py-2 text-primary">Year: {outfit.year}</span>}
                  {outfit.colorPalette && <span className="rounded-full bg-secondary px-4 py-2 text-primary">Palette: {outfit.colorPalette}</span>}
                </div>
                {/* Quick links */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <Link href={`/celebrities/${outfit.celebrityId}`} className="rounded-full border border-black/10 px-4 py-2 text-sm text-primary transition hover:bg-secondary">
                    View {outfit.celebrityName} →
                  </Link>
                  <Link href={`/try-on?outfit=${outfit.id}`} className="rounded-full border border-accent/30 bg-accent/5 px-4 py-2 text-sm text-accent transition hover:bg-accent hover:text-white">
                    Virtual Try-On
                  </Link>
                  <Link href="/size-estimator" className="rounded-full border border-black/10 px-4 py-2 text-sm text-primary transition hover:bg-secondary">
                    Size Guide
                  </Link>
                </div>
              </div>
            </div>

            {/* Similar outfits */}
            <SimilarOutfits currentOutfit={outfit} allOutfits={allOutfits} />
          </div>

          <div className="space-y-6">
            <AddToCartButton outfit={outfit} />

            <div className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Delivery & Fit</p>
              <div className="mt-4 space-y-3 text-sm text-text/70">
                <p>Estimated dispatch: 7–10 working days</p>
                <p>Fabric: premium replica selection based on catalogue metadata</p>
                <p>Size options: XS to XXL</p>
                <Link href="/size-estimator" className="block font-medium text-accent underline-offset-4 hover:underline">
                  Use Size Estimator →
                </Link>
              </div>
            </div>

            <div className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Linked Manufacturers</p>
              <div className="mt-4 space-y-3">
                {linkedManufacturers.length > 0 ? (
                  linkedManufacturers.map((manufacturer) =>
                    manufacturer ? (
                      <div key={manufacturer.id} className="rounded-2xl border border-black/6 px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-medium text-primary">{manufacturer.name}</p>
                          <p className="text-sm text-text/60">★ {manufacturer.rating.toFixed(1)}</p>
                        </div>
                        <p className="text-sm text-text/60">{manufacturer.location}</p>
                        <p className="text-xs text-text/50">{manufacturer.verified ? "✓ Verified manufacturer" : "Pending verification"}</p>
                        {manufacturer.specialties?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {manufacturer.specialties.map((s) => (
                              <span key={s} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-primary">{s}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : null
                  )
                ) : (
                  <p className="text-sm text-text/60">No manufacturer linked yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Quick Actions</p>
              <div className="mt-4 space-y-2">
                <Link href="/bulk-orders" className="block rounded-xl border border-black/10 px-4 py-3 text-sm text-primary transition hover:bg-secondary">
                  🎊 Order for a group / wedding
                </Link>
                <Link href="/returns" className="block rounded-xl border border-black/10 px-4 py-3 text-sm text-primary transition hover:bg-secondary">
                  ↩ Returns & refund policy
                </Link>
                <Link href="/community" className="block rounded-xl border border-black/10 px-4 py-3 text-sm text-primary transition hover:bg-secondary">
                  📸 See community looks
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
