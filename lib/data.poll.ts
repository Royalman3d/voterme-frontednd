export type PollCategory =
  | "Entertainment"
  | "Sports"
  | "Anime & Manga"
  | "Movies & TV"
  | "Governance"
  | "Economy"
  | "Education"
  | "Technology"
  | "Community";

export const POLL_CATEGORIES: Array<PollCategory | "All"> = [
  "All",
  "Entertainment",
  "Sports",
  "Anime & Manga",
  "Movies & TV",
  "Governance",
  "Economy",
  "Education",
  "Technology",
  "Community",
];

export const DEFAULT_THUMB =
  "https://res.cloudinary.com/dcyvdveuv/image/upload/v1795548960/space-colors-and-oil-liquid-colorful-abstract-background-picjumbo-com_xuibpt.jpg";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
