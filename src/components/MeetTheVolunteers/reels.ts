export const LOCAL_VIDEOS = [
  {
    id: "mohsen",
    firstName: "Mohsen",
    cover: "/images/meet-the-volunteers/mohsen.webp",
    video: "/videos/meet-the-volunteers/mohsen.mp4",
  },
  {
    id: "chris",
    firstName: "Chris",
    cover: "/images/meet-the-volunteers/chris.webp",
    video: "/videos/meet-the-volunteers/chris.mp4",
  },
  {
    id: "manar",
    firstName: "Manar",
    cover: "/images/meet-the-volunteers/manar.webp",
    video: "/videos/meet-the-volunteers/manar.mp4",
  },
  {
    id: "anna",
    firstName: "Anna",
    cover: "/images/meet-the-volunteers/anna.webp",
    video: "/videos/meet-the-volunteers/anna.mp4",
  },
] as const;

export const REELS = [
  { id: "DdoY8XGNiR-", firstName: "Alex", cover: "/images/meet-the-volunteers/alex.webp" },
  {
    id: "DaiuqkiNZbT",
    firstName: "Margrét",
    cover: "/images/meet-the-volunteers/margret.webp",
    coverPosition: "center bottom",
  },
  { id: "DZJ6R1XNrck", firstName: "Dana", cover: "/images/meet-the-volunteers/dana.webp" },
  { id: "DQoBnrRCBTj", firstName: "Hesham", cover: "/images/meet-the-volunteers/hesham.webp" },
  {
    id: "DX9Jrd-tCFW",
    firstName: "Alena",
    cover: "/images/meet-the-volunteers/alena.webp",
    coverPosition: "center 25%",
  },
  { id: "DUSrEe6De2f", firstName: "Ricardo", cover: "/images/meet-the-volunteers/ricardo.webp" },
] as const satisfies readonly { id: string; firstName: string; cover?: string; coverPosition?: string }[];
