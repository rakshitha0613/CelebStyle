import { Navbar } from "@/components/navbar";
import { CommunityBoard } from "./community-board";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function getPosts() {
  try {
    const res = await fetch(`${BASE}/api/community`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

async function getOutfits() {
  try {
    const res = await fetch(`${BASE}/api/outfits`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

export default async function CommunityPage() {
  const [posts, outfits] = await Promise.all([getPosts(), getOutfits()]);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Community</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">Fashion Board</h1>
        <p className="mt-4 text-text/70">See how fans are wearing their CelebStyle looks. Share yours and inspire others.</p>
        <CommunityBoard initialPosts={posts} outfits={outfits} />
      </section>
    </main>
  );
}
