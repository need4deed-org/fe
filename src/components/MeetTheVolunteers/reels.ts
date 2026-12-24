const cover = (name: string) => `/images/meet-the-volunteers/${name}.webp`;
const video = (name: string) => `/videos/meet-the-volunteers/${name}.mp4`;

export const REELS = [
  { id: "mohsen", firstName: "Mohsen", cover: cover("mohsen"), video: video("mohsen") },
  { id: "chris", firstName: "Chris", cover: cover("chris"), video: video("chris") },
  { id: "manar", firstName: "Manar", cover: cover("manar"), video: video("manar") },
  { id: "anna", firstName: "Anna", cover: cover("anna"), video: video("anna") },
  { id: "DdoY8XGNiR-", firstName: "Alex", cover: cover("alex") },
  { id: "DaiuqkiNZbT", firstName: "Margrét", cover: cover("margret") },
  { id: "DZJ6R1XNrck", firstName: "Dana", cover: cover("dana") },
  { id: "DQoBnrRCBTj", firstName: "Hesham", cover: cover("hesham") },
  { id: "DX9Jrd-tCFW", firstName: "Alena", cover: cover("alena") },
  { id: "DUSrEe6De2f", firstName: "Ricardo", cover: cover("ricardo") },
] satisfies { id: string; firstName: string; cover?: string; video?: string }[];
