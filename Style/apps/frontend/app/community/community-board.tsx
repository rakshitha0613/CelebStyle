"use client";

import { useState } from "react";
import Link from "next/link";
import type { Outfit } from "@/lib/api";

type Comment = { author: string; text: string; createdAt: string };
type Post = {
  id: string;
  authorName: string;
  outfitId: string;
  outfitName: string;
  celebrityName: string;
  imageUrl: string;
  caption: string;
  likes: number;
  likedBy: string[];
  comments: Comment[];
  status: string;
  createdAt: string;
};

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export function CommunityBoard({ initialPosts, outfits }: { initialPosts: Post[]; outfits: Outfit[] }) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ authorName: "", outfitId: "", imageUrl: "", caption: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState("");
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [commentAuthor, setCommentAuthor] = useState<Record<string, string>>({});
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  const handleLike = async (postId: string) => {
    try {
      const res = await fetch(`${BASE}/api/community/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: "guest-" + Math.random().toString(36).slice(2, 8) }),
      });
      const data = await res.json();
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, likes: data.data.likes } : p));
    } catch { /* ignore */ }
  };

  const handleComment = async (postId: string) => {
    const text = commentText[postId]?.trim();
    const author = commentAuthor[postId]?.trim() || "Anonymous";
    if (!text) return;
    try {
      const res = await fetch(`${BASE}/api/community/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, text }),
      });
      const data = await res.json();
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: [...p.comments, data.data] } : p));
      setCommentText((prev) => ({ ...prev, [postId]: "" }));
    } catch { /* ignore */ }
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMsg("");
    try {
      const selectedOutfit = outfits.find((o) => o.id === form.outfitId);
      const res = await fetch(`${BASE}/api/community`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: form.authorName,
          outfitId: form.outfitId,
          outfitName: selectedOutfit?.movieName || "",
          celebrityName: selectedOutfit?.celebrityName || "",
          imageUrl: form.imageUrl,
          caption: form.caption,
        }),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setSubmitMsg("Your look has been submitted for review! It will appear after moderation.");
      setForm({ authorName: "", outfitId: "", imageUrl: "", caption: "" });
      setShowForm(false);
    } catch {
      setSubmitMsg("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const cls = "w-full rounded-xl border border-black/10 bg-background px-4 py-2.5 text-sm text-primary placeholder:text-text/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  return (
    <div className="mt-10">
      {/* Submit button */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-text/60">{posts.length} community looks</p>
        <button onClick={() => setShowForm(!showForm)} className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-background transition hover:opacity-90">
          + Share Your Look
        </button>
      </div>

      {submitMsg && (
        <div className="mt-4 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3 text-sm text-accent">{submitMsg}</div>
      )}

      {/* Submit form */}
      {showForm && (
        <form onSubmit={handleSubmitPost} className="mt-6 rounded-[28px] border border-black/6 bg-white p-6 shadow-sm space-y-4">
          <p className="text-xs uppercase tracking-[0.28em] text-accent">Share Your Look</p>
          <p className="text-sm text-text/60">Posts are reviewed before going live. Keep it fashion-forward!</p>
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Your Name *</label>
            <input value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} required placeholder="Your name" className={cls} />
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Which Outfit? *</label>
            <select value={form.outfitId} onChange={(e) => setForm({ ...form, outfitId: e.target.value })} required className={cls}>
              <option value="">Select the outfit you wore</option>
              {outfits.map((o) => (
                <option key={o.id} value={o.id}>{o.celebrityName} — {o.category} ({o.movieName})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Photo URL</label>
            <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://... (link to your photo)" className={cls} />
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-[0.24em] text-text/60">Caption *</label>
            <textarea value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} required rows={3} placeholder="Tell us about your look..." className={cls} />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={submitting} className="flex-1 rounded-full bg-primary py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
              {submitting ? "Submitting..." : "Submit for Review"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded-full border border-black/10 py-3 text-sm font-medium text-primary transition hover:bg-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Posts grid */}
      {posts.length === 0 ? (
        <div className="mt-10 rounded-[24px] border border-black/6 bg-white p-12 text-center shadow-sm">
          <p className="font-serif text-2xl text-primary">No community posts yet</p>
          <p className="mt-2 text-sm text-text/60">Be the first to share your CelebStyle look!</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="rounded-[28px] border border-black/6 bg-white shadow-sm overflow-hidden">
              {/* Image */}
              <div className="aspect-[4/3] bg-primary">
                {post.imageUrl && <img src={post.imageUrl} alt={post.caption} className="h-full w-full object-cover" />}
              </div>

              <div className="p-5 space-y-3">
                {/* Author + outfit tag */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-primary">{post.authorName}</p>
                    <p className="text-xs text-text/60">{post.celebrityName} · {post.outfitName}</p>
                  </div>
                  <Link href={`/outfits/${post.outfitId}`} className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary transition hover:bg-secondary/80">
                    Shop Look →
                  </Link>
                </div>

                <p className="text-sm leading-6 text-text/75">{post.caption}</p>

                {/* Like + comment toggle */}
                <div className="flex items-center gap-4 pt-1">
                  <button onClick={() => handleLike(post.id)} className="flex items-center gap-1.5 text-sm text-text/60 transition hover:text-accent">
                    <span>♥</span>
                    <span>{post.likes}</span>
                  </button>
                  <button onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)} className="text-sm text-text/60 transition hover:text-accent">
                    💬 {post.comments.length}
                  </button>
                </div>

                {/* Comments */}
                {expandedPost === post.id && (
                  <div className="space-y-3 border-t border-black/5 pt-3">
                    {post.comments.map((c, i) => (
                      <div key={i} className="text-sm">
                        <span className="font-medium text-primary">{c.author}: </span>
                        <span className="text-text/70">{c.text}</span>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-1">
                      <input
                        value={commentAuthor[post.id] || ""}
                        onChange={(e) => setCommentAuthor((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        placeholder="Your name"
                        className="w-24 rounded-xl border border-black/10 bg-background px-3 py-2 text-xs text-primary"
                      />
                      <input
                        value={commentText[post.id] || ""}
                        onChange={(e) => setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        placeholder="Add a comment..."
                        className="flex-1 rounded-xl border border-black/10 bg-background px-3 py-2 text-xs text-primary"
                        onKeyDown={(e) => e.key === "Enter" && handleComment(post.id)}
                      />
                      <button onClick={() => handleComment(post.id)} className="rounded-xl bg-primary px-3 py-2 text-xs font-medium text-background">
                        Post
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
