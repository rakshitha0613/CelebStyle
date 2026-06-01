import { Navbar } from "@/components/navbar";
import { getOutfits, getCelebrities } from "@/lib/api";
import Link from "next/link";

export default async function MoviesPage() {
  const [outfits, celebrities] = await Promise.all([getOutfits(), getCelebrities()]);

  const celebMap = new Map(celebrities.map((c) => [c.id, c]));

  // Group by movie/show
  const movieMap = new Map<string, typeof outfits>();
  for (const outfit of outfits) {
    const key = outfit.movieName;
    if (!movieMap.has(key)) movieMap.set(key, []);
    movieMap.get(key)!.push(outfit);
  }

  const movies = [...movieMap.entries()].sort((a, b) => b[1].length - a[1].length);

  // Outfits with character names (costume browser)
  const costumeOutfits = outfits.filter((o) => o.characterName);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Movie & Character Browser</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">Browse by Film & Character</h1>
        <p className="mt-4 text-text/70">Find exact costumes worn by characters across Indian and international films.</p>

        {/* Character Costumes */}
        {costumeOutfits.length > 0 && (
          <div className="mt-12">
            <p className="text-xs uppercase tracking-[0.32em] text-accent">Character Costumes</p>
            <h2 className="mt-3 font-serif text-3xl text-primary">Iconic on-screen looks</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {costumeOutfits.map((outfit) => {
                const celeb = celebMap.get(outfit.celebrityId);
                return (
                  <Link key={outfit.id} href={`/outfits/${outfit.id}`} className="group flex gap-4 rounded-[24px] border border-black/6 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-luxe">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-primary">
                      {outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover" />}
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-accent">{outfit.movieName}</p>
                      <p className="mt-1 font-medium text-primary">{outfit.characterName}</p>
                      <p className="text-sm text-text/60">{celeb?.name} · {outfit.category}</p>
                      {outfit.year && <p className="text-xs text-text/40">{outfit.year}</p>}
                      <p className="mt-1 text-sm font-medium text-primary">₹{outfit.price.toLocaleString("en-IN")}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* All Movies */}
        <div className="mt-16">
          <p className="text-xs uppercase tracking-[0.32em] text-accent">All Films & Events</p>
          <h2 className="mt-3 font-serif text-3xl text-primary">{movies.length} films catalogued</h2>
          <div className="mt-6 space-y-8">
            {movies.map(([movieName, movieOutfits]) => (
              <div key={movieName} className="rounded-[28px] border border-black/6 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-2xl text-primary">{movieName}</h3>
                    <p className="mt-1 text-sm text-text/60">{movieOutfits.length} {movieOutfits.length === 1 ? "look" : "looks"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[...new Set(movieOutfits.map((o) => o.occasion))].map((occ) => (
                      <span key={occ} className="rounded-full bg-secondary px-3 py-1 text-xs text-primary">{occ}</span>
                    ))}
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {movieOutfits.map((outfit) => {
                    const celeb = celebMap.get(outfit.celebrityId);
                    return (
                      <Link key={outfit.id} href={`/outfits/${outfit.id}`} className="flex items-center gap-3 rounded-2xl border border-black/5 p-3 transition hover:bg-secondary/40">
                        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-primary">
                          {outfit.imageUrl && <img src={outfit.imageUrl} alt={outfit.category} className="h-full w-full object-cover" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-primary">{outfit.category}</p>
                          <p className="text-xs text-text/60">{celeb?.name}{outfit.characterName ? ` · ${outfit.characterName}` : ""}</p>
                          <p className="text-xs font-medium text-primary">₹{outfit.price.toLocaleString("en-IN")}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
