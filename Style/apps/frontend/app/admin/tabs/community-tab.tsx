"use client";

import { useEffect, useState } from "react";

type Post = {
  id: string;
  authorName: string;
  outfitName: string;
  celebrityName: string;
  imageUrl: string;
  caption: string;
  likes: number;
  status: string;
  createdAt: string;
};

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export function CommunityTab() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${BASE}/api/community?status=${filter}`)
      .then((r) => r.json())
      .then((d) => { setPosts(d.data ?? []); setLoading(false); });
  }, [filter]);

  const moderate = async (id: string, status: "approved" | "rejected") => {
    await fetch(`${BASE}/api/community/${id}/moderate`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div>
      <div className="flex gap-2">
        {["pending", "approved", "rejected"].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition capitalize ${filter === s ? "bg-primary text-background" : "border border-black/10 text-text/60 hover:bg-secondary"}`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-8 text-center text-sm text-text/60">Loading posts...</p>
      ) : posts.length === 0 ? (
        <p className="mt-8 text-center text-sm text-text/60">No {filter} posts.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="flex gap-4 rounded-[24px] border border-black/6 bg-white p-5 shadow-sm">
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-primary">
                {post.imageUrl && <img src={post.imageUrl} alt={post.authorName} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-primary">{post.authorName}</p>
                    <p className="text-xs text-text/60">{post.celebrityName} · {post.outfitName}</p>
                    <p className="mt-2 text-sm text-text/70">{post.caption}</p>
                    <p className="mt-1 text-xs text-text/40">♥ {post.likes} · {new Date(post.createdAt).toLocaleDateString()}</p>
                  </div>
                  {filter === "pending" && (
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => moderate(post.id, "approved")} className="rounded-full bg-green-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-green-700">
                        Approve
                      </button>
                      <button onClick={() => moderate(post.id, "rejected")} className="rounded-full border border-red-200 px-4 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50">
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
