import { Router } from "express";
import type { Request, Response } from "express";

export type CommunityPost = {
  id: string;
  authorName: string;
  authorEmail: string;
  outfitId: string;
  outfitName: string;
  celebrityName: string;
  imageUrl: string;
  caption: string;
  likes: number;
  likedBy: string[];
  comments: Array<{ author: string; text: string; createdAt: string }>;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export const communityStore: CommunityPost[] = [
  {
    id: "post-demo-1",
    authorName: "Priya Sharma",
    authorEmail: "priya@example.com",
    outfitId: "look-deepika-padukone-wedding",
    outfitName: "Wedding Edit",
    celebrityName: "Deepika Padukone",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Deepika_Padukone_2025_%281%29.png/330px-Deepika_Padukone_2025_%281%29.png",
    caption: "Wore this stunning saree to my cousin's wedding — got so many compliments! 💫",
    likes: 42,
    likedBy: [],
    comments: [
      { author: "Meera K", text: "You look absolutely gorgeous!", createdAt: new Date().toISOString() },
      { author: "Riya S", text: "Where did you get this? Love it!", createdAt: new Date().toISOString() }
    ],
    status: "approved",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "post-demo-2",
    authorName: "Arjun Mehta",
    authorEmail: "arjun@example.com",
    outfitId: "look-shah-rukh-khan-red-carpet",
    outfitName: "Award Night Edit",
    celebrityName: "Shah Rukh Khan",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Shah_Rukh_Khan_graces_the_launch_of_the_new_Santro.jpg/330px-Shah_Rukh_Khan_graces_the_launch_of_the_new_Santro.jpg",
    caption: "Wore the bandhgala to my office awards night. Felt like a king! 👑",
    likes: 28,
    likedBy: [],
    comments: [
      { author: "Vikram P", text: "Bhai looking fire 🔥", createdAt: new Date().toISOString() }
    ],
    status: "approved",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  }
];

export const communityRouter = Router();

// GET all approved posts
communityRouter.get("/", (req: Request, res: Response) => {
  const { status } = req.query as { status?: string };
  const posts = status
    ? communityStore.filter((p) => p.status === status)
    : communityStore.filter((p) => p.status === "approved");
  res.json({ data: posts });
});

// GET single post
communityRouter.get("/:id", (req: Request, res: Response) => {
  const post = communityStore.find((p) => p.id === req.params.id);
  if (!post) { res.status(404).json({ message: "Post not found" }); return; }
  res.json({ data: post });
});

// POST create post (goes to pending moderation)
communityRouter.post("/", (req: Request, res: Response) => {
  const { authorName, authorEmail, outfitId, outfitName, celebrityName, imageUrl, caption } = req.body;
  if (!authorName || !outfitId || !caption) {
    res.status(400).json({ message: "authorName, outfitId, and caption are required" });
    return;
  }
  const post: CommunityPost = {
    id: `post-${Date.now()}`,
    authorName,
    authorEmail: authorEmail || "",
    outfitId,
    outfitName: outfitName || "",
    celebrityName: celebrityName || "",
    imageUrl: imageUrl || "",
    caption,
    likes: 0,
    likedBy: [],
    comments: [],
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  communityStore.unshift(post);
  res.status(201).json({ data: post });
});

// POST like/unlike a post
communityRouter.post("/:id/like", (req: Request, res: Response) => {
  const post = communityStore.find((p) => p.id === req.params.id);
  if (!post) { res.status(404).json({ message: "Post not found" }); return; }
  const { userId } = req.body;
  const identifier = userId || "anonymous";
  if (post.likedBy.includes(identifier)) {
    post.likedBy = post.likedBy.filter((id) => id !== identifier);
    post.likes = Math.max(0, post.likes - 1);
  } else {
    post.likedBy.push(identifier);
    post.likes += 1;
  }
  res.json({ data: { likes: post.likes, liked: post.likedBy.includes(identifier) } });
});

// POST add comment
communityRouter.post("/:id/comment", (req: Request, res: Response) => {
  const post = communityStore.find((p) => p.id === req.params.id);
  if (!post) { res.status(404).json({ message: "Post not found" }); return; }
  const { author, text } = req.body;
  if (!author || !text) { res.status(400).json({ message: "author and text required" }); return; }
  const comment = { author, text, createdAt: new Date().toISOString() };
  post.comments.push(comment);
  res.status(201).json({ data: comment });
});

// PATCH moderate post (admin)
communityRouter.patch("/:id/moderate", (req: Request, res: Response) => {
  const post = communityStore.find((p) => p.id === req.params.id);
  if (!post) { res.status(404).json({ message: "Post not found" }); return; }
  const { status } = req.body as { status: "approved" | "rejected" };
  if (!status) { res.status(400).json({ message: "status required" }); return; }
  post.status = status;
  res.json({ data: post });
});
