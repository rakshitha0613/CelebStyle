import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { getCelebrity, getOutfits, getStorefront, getOrders, getCommissionSummary } from "@/lib/api";
import { OutfitCard } from "@/components/outfit-card";

type Props = {
  params: Promise<{ celebrityId: string }>;
};

export default async function StorefrontDetailPage({ params }: Props) {
  const { celebrityId } = await params;
  const [storefront, celebrity, outfits, allOrders, commission] = await Promise.all([
    getStorefront(celebrityId),
    getCelebrity(celebrityId),
    getOutfits({ celebrityId }),
    getOrders(),
    getCommissionSummary(),
  ]);

  if (!storefront || !celebrity) notFound();

  // Analytics: orders containing this celebrity's outfits
  const outfitIds = new Set(outfits.map((o) => o.id));
  const relatedOrders = allOrders.filter((order) =>
    order.items.some((item) => outfitIds.has(item.outfitId))
  );
  const totalRevenue = relatedOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const celebrityEarnings = Math.round(totalRevenue * 0.05);
  const topOutfitId = relatedOrders
    .flatMap((o) => o.items.map((i) => i.outfitId))
    .reduce<Record<string, number>>((acc, id) => { acc[id] = (acc[id] || 0) + 1; return acc; }, {});
  const topOutfit = outfits.find((o) => o.id === Object.entries(topOutfitId).sort((a, b) => b[1] - a[1])[0]?.[0]);

  // Featured outfits (endorsed)
  const featuredOutfits = storefront.featuredOutfitIds?.length
    ? outfits.filter((o) => storefront.featuredOutfitIds.includes(o.id))
    : outfits.slice(0, 3);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Link href="/storefronts" className="text-sm font-medium text-accent underline-offset-4 hover:underline">
          ← Back to storefronts
        </Link>

        {/* Banner */}
        <div className="mt-6 overflow-hidden rounded-[32px] border border-black/6 bg-white shadow-sm">
          <div className="aspect-[21/8] bg-primary">
            {(storefront.bannerImage || celebrity.bannerImage) && (
              <img src={storefront.bannerImage || celebrity.bannerImage} alt={storefront.displayName} className="h-full w-full object-cover opacity-70" />
            )}
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <p className="text-xs uppercase tracking-[0.36em] text-accent">
                {storefront.verified ? "✓ Verified storefront" : "Storefront pending review"}
              </p>
              <h1 className="mt-3 font-serif text-5xl text-primary">{storefront.displayName}</h1>
              <p className="mt-4 max-w-2xl text-text/70">{storefront.message}</p>
            </div>
            <Link href={`/celebrities/${celebrity.id}`} className="shrink-0 rounded-full border border-black/10 px-5 py-2.5 text-sm font-medium text-primary transition hover:bg-secondary">
              View Celebrity Profile →
            </Link>
          </div>
        </div>

        {/* Storefront Analytics */}
        <div className="mt-10">
          <p className="text-xs uppercase tracking-[0.32em] text-accent">Storefront Analytics</p>
          <h2 className="mt-3 font-serif text-3xl text-primary">Performance Dashboard</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.24em] text-accent">Looks Catalogued</p>
              <p className="mt-3 font-serif text-4xl text-primary">{outfits.length}</p>
            </div>
            <div className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.24em] text-accent">Orders</p>
              <p className="mt-3 font-serif text-4xl text-primary">{relatedOrders.length}</p>
            </div>
            <div className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.24em] text-accent">Revenue Generated</p>
              <p className="mt-3 font-serif text-4xl text-primary">₹{totalRevenue.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.24em] text-accent">Celebrity Earnings (5%)</p>
              <p className="mt-3 font-serif text-4xl text-primary">₹{celebrityEarnings.toLocaleString("en-IN")}</p>
            </div>
          </div>

          {/* Top performing outfit */}
          {topOutfit && (
            <div className="mt-6 flex items-center gap-4 rounded-[24px] border border-black/6 bg-white p-5 shadow-sm">
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-2xl bg-primary">
                {topOutfit.imageUrl && <img src={topOutfit.imageUrl} alt={topOutfit.category} className="h-full w-full object-cover" />}
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-accent">Top Performing Look</p>
                <p className="mt-1 font-medium text-primary">{topOutfit.category} — {topOutfit.movieName}</p>
                <p className="text-sm text-text/60">{topOutfitId[topOutfit.id]} orders · ₹{topOutfit.price.toLocaleString("en-IN")}</p>
              </div>
              <Link href={`/outfits/${topOutfit.id}`} className="ml-auto rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-primary transition hover:bg-secondary">
                View →
              </Link>
            </div>
          )}

          {/* Occasion breakdown */}
          {outfits.length > 0 && (
            <div className="mt-6 rounded-[24px] border border-black/6 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.24em] text-accent">Occasion Breakdown</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(outfits.reduce<Record<string, number>>((acc, o) => {
                  acc[o.occasion] = (acc[o.occasion] || 0) + 1; return acc;
                }, {})).sort((a, b) => b[1] - a[1]).map(([occ, count]) => (
                  <Link key={occ} href={`/search?occasion=${encodeURIComponent(occ)}&celebrityId=${celebrity.id}`}
                    className="rounded-full bg-secondary px-4 py-2 text-sm text-primary transition hover:bg-primary hover:text-background">
                    {occ}: {count}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Endorsed / Featured looks */}
        {featuredOutfits.length > 0 && (
          <div className="mt-12">
            <p className="text-xs uppercase tracking-[0.32em] text-accent">Personally Endorsed</p>
            <h2 className="mt-3 font-serif text-3xl text-primary">Featured looks</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {featuredOutfits.map((outfit) => (
                <div key={outfit.id} className="relative">
                  <div className="absolute -top-2 left-4 z-10 rounded-full bg-gold px-3 py-1 text-xs font-medium text-primary shadow">
                    ✓ Endorsed
                  </div>
                  <OutfitCard outfit={outfit} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All looks */}
        <div className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-accent">Full Catalogue</p>
              <h2 className="mt-3 font-serif text-3xl text-primary">All {outfits.length} looks</h2>
            </div>
            <Link href={`/search?celebrityId=${celebrity.id}`} className="text-sm font-medium text-accent underline-offset-4 hover:underline">
              Filter & sort →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {outfits.map((outfit) => (
              <OutfitCard key={outfit.id} outfit={outfit} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
