export type Celebrity = {
  id: string;
  name: string;
  industry: string;
  bio: string;
  profileImage: string;
  bannerImage: string;
  styleTags: string[];
};

export type Outfit = {
  id: string;
  celebrityId: string;
  celebrityName: string;
  movieName: string;
  occasion: string;
  category: string;
  colorPalette: string;
  price: number;
  imageUrl: string;
  description: string;
};
// Re-export API types so frontend components import types from a single place.
export type { Celebrity, Outfit } from "./api";

// NOTE: All runtime data should be retrieved from the backend API via `lib/api.ts`.
// This file no longer includes static seed data; use the functions in `lib/api.ts`.
