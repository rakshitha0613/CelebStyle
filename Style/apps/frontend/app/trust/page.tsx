import { Navbar } from "@/components/navbar";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

type TrustResponse = {
  data: {
    trustScore: number;
    lastReviewed: string;
    commercialLaunch: { ready: boolean; status: string; summary: string; blockers: string[] };
    sourceSummary: Record<string, { count: number; currentSource: string; publicImageFallback?: string; verification: string[] }>;
    authentication: { implemented: string[]; demoLimitations: string[] };
    virtualTryOn: { currentMode: string; process: string[]; productionUpgrade: string[] };
    buyerProtection: string[];
  };
};

async function getTrustData() {
  const response = await fetch(`${BASE}/api/trust`, { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load trust data");
  return (await response.json()) as TrustResponse;
}

export default async function TrustPage() {
  const { data } = await getTrustData();
  const sourceEntries = Object.entries(data.sourceSummary);
  const readyItems = [
    "Portfolio/demo deployment",
    "Transparent data-source disclosure",
    "Compiled frontend and backend",
    "Customer safety workflows",
  ];

  return (
    <main>
      <Navbar />

      <section className="border-b border-black/10 bg-primary text-background">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-gold">Commercial Readiness Center</p>
            <h1 className="mt-4 max-w-4xl font-serif text-5xl leading-tight sm:text-6xl">
              A professional trust layer for a celebrity-inspired commerce platform
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-background/75">
              CelebStyle is presented as a launch-shaped marketplace with clear verification boundaries. It is suitable
              for demo review today, and it names the exact controls required before a real public commercial launch.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="border border-gold/60 bg-gold px-4 py-2 text-sm font-semibold text-primary">
                Demo ready
              </span>
              <span className="border border-red-300/60 bg-red-950/40 px-4 py-2 text-sm font-semibold text-red-100">
                Commercial launch blocked
              </span>
            </div>
          </div>

          <div className="border border-white/15 bg-white/8 p-6 shadow-luxe">
            <p className="text-xs uppercase tracking-[0.26em] text-gold">Current launch decision</p>
            <p className="mt-4 font-serif text-4xl">{data.commercialLaunch.ready ? "Approved" : "Not approved"}</p>
            <p className="mt-3 text-sm leading-6 text-background/70">{data.commercialLaunch.summary}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="border border-white/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-background/50">Trust score</p>
                <p className="mt-2 font-serif text-4xl text-gold">{data.trustScore}</p>
              </div>
              <div className="border border-white/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-background/50">Last review</p>
                <p className="mt-3 text-lg font-semibold">{data.lastReviewed}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-4">
          {readyItems.map((item) => (
            <div key={item} className="border border-black/10 bg-white p-5 shadow-sm">
              <p className="text-xs uppercase tracking-[0.22em] text-accent">Ready</p>
              <p className="mt-2 text-sm font-semibold text-primary">{item}</p>
            </div>
          ))}
        </div>

        <section className="mt-10 border border-red-200 bg-white p-6 shadow-soft">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-red-700">{data.commercialLaunch.status}</p>
              <h2 className="mt-2 font-serif text-3xl text-primary">Commercial launch blockers</h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-text/65">
              These are not cosmetic tasks. Each one closes a real operational, legal, payment, or security gap.
            </p>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {data.commercialLaunch.blockers.map((item) => (
              <div key={item} className="border border-red-100 bg-red-50 px-4 py-4 text-sm font-medium text-red-950">
                {item}
              </div>
            ))}
          </div>
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {sourceEntries.map(([key, source]) => (
            <section key={key} className="border border-black/10 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.24em] text-accent">{key}</p>
              <p className="mt-2 font-serif text-5xl text-primary">{source.count}</p>
              <p className="mt-3 text-sm leading-6 text-text/60">{source.currentSource}</p>
              {source.publicImageFallback && <p className="mt-3 text-sm leading-6 text-text/60">{source.publicImageFallback}</p>}
              <div className="mt-5 space-y-3">
                {source.verification.map((item) => (
                  <p key={item} className="border-l-2 border-gold pl-3 text-sm leading-6 text-text/75">{item}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="border border-black/10 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Authentication</p>
            <h2 className="mt-2 font-serif text-3xl text-primary">Implemented security controls</h2>
            <div className="mt-5 space-y-3">
              {data.authentication.implemented.map((item) => (
                <p key={item} className="bg-secondary/45 px-4 py-3 text-sm text-primary">{item}</p>
              ))}
            </div>
            <p className="mt-6 text-xs uppercase tracking-[0.24em] text-accent">Required before launch</p>
            <div className="mt-3 space-y-2">
              {data.authentication.demoLimitations.map((item) => (
                <p key={item} className="text-sm leading-6 text-text/65">{item}</p>
              ))}
            </div>
          </section>

          <section className="border border-black/10 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Verification operating model</p>
            <h2 className="mt-2 font-serif text-3xl text-primary">How catalogue details should be approved</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {["Draft", "Source checked", "Image rights checked", "Manufacturer verified", "Admin approved", "Published"].map((step, index) => (
                <div key={step} className="border border-black/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-text/40">Step {index + 1}</p>
                  <p className="mt-2 text-sm font-semibold text-primary">{step}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <section className="border border-black/10 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Buyer protection</p>
            <h2 className="mt-2 font-serif text-3xl text-primary">Customer-facing trust features</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {data.buyerProtection.map((item) => (
                <p key={item} className="bg-secondary/50 px-4 py-3 text-sm text-primary">{item}</p>
              ))}
            </div>
          </section>

          <section className="border border-black/10 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">Try-on disclosure</p>
            <h2 className="mt-2 font-serif text-3xl text-primary">{data.virtualTryOn.currentMode}</h2>
            <ol className="mt-5 space-y-3 text-sm leading-6 text-text/70">
              {data.virtualTryOn.process.map((item, index) => (
                <li key={item}>{index + 1}. {item}</li>
              ))}
            </ol>
          </section>
        </div>
      </section>
    </main>
  );
}
