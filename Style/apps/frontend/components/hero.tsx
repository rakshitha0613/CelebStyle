import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero text-background">
      <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-l from-gold/20 via-transparent to-transparent lg:block" />

      <div className="relative mx-auto grid min-h-[84vh] max-w-7xl items-center gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
        <div className="max-w-3xl space-y-8">
          <div className="inline-flex rounded-full border border-gold/40 bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.38em] text-gold">
            International Replica Couture
          </div>

          <div className="space-y-5">
            <h1 className="font-serif text-5xl leading-[1.01] sm:text-6xl lg:text-7xl">
              Wear What Your Icon Wears
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-background/82 sm:text-xl">
              From red carpets in Mumbai to premieres in London, discover globally curated celebrity looks with verified makers, smart fit guidance, and premium shopping confidence.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link href="/celebrities" className="rounded-full bg-gold px-7 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary transition hover:-translate-y-0.5">
              Explore Celebrities
            </Link>
            <Link href="/search" className="rounded-full border border-background/30 px-7 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-background transition hover:bg-background/10">
              Browse Looks
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-[26px] border border-white/20 bg-white/10 p-5 backdrop-blur-md">
            <p className="text-xs uppercase tracking-[0.28em] text-gold">Global Scale</p>
            <p className="mt-3 font-serif text-4xl">68+</p>
            <p className="mt-1 text-sm text-background/75">Celebrity profiles with curated outfit archives</p>
          </div>
          <div className="rounded-[26px] border border-white/20 bg-white/10 p-5 backdrop-blur-md">
            <p className="text-xs uppercase tracking-[0.28em] text-gold">Smart Commerce</p>
            <p className="mt-3 font-serif text-4xl">5%</p>
            <p className="mt-1 text-sm text-background/75">Automated celebrity commission on endorsed sales</p>
          </div>
          <div className="rounded-[26px] border border-white/20 bg-white/10 p-5 backdrop-blur-md sm:col-span-2 lg:col-span-1">
            <p className="text-xs uppercase tracking-[0.28em] text-gold">Fan Experience</p>
            <p className="mt-3 text-sm leading-7 text-background/80">
              Search by movie, occasion, and style DNA. Save looks, compare fits, and move from inspiration to checkout in minutes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}