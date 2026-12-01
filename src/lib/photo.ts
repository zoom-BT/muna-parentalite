// Photo de profil : recadrée en carré et compressée côté téléphone (WebP 256 px,
// ~20 Ko) avant envoi, pour économiser les données mobiles.
import { supabase } from "./supabase";

const TAILLE = 256;

export async function preparerPhoto(fichier: File): Promise<Blob> {
  if (!fichier.type.startsWith("image/")) throw new Error("Choisis une image.");
  const bitmap = await createImageBitmap(fichier);
  const cote = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = TAILLE;
  canvas.height = TAILLE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image illisible.");
  ctx.drawImage(
    bitmap,
    (bitmap.width - cote) / 2,
    (bitmap.height - cote) / 2,
    cote,
    cote,
    0,
    0,
    TAILLE,
    TAILLE,
  );
  bitmap.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", 0.8));
  if (blob) return blob;
  // Navigateurs sans WebP : repli JPEG
  const jpeg = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.8));
  if (!jpeg) throw new Error("Image illisible.");
  return jpeg;
}

export async function envoyerPhoto(userId: string, image: Blob): Promise<string> {
  const sb = supabase();
  if (!sb) throw new Error("Comptes indisponibles.");
  const chemin = `${userId}/avatar.${image.type === "image/jpeg" ? "jpg" : "webp"}`;
  const { error } = await sb.storage
    .from("avatars")
    .upload(chemin, image, { upsert: true, contentType: image.type, cacheControl: "60" });
  if (error) throw new Error(error.message);
  return chemin;
}

export async function urlPhoto(chemin: string): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb.storage.from("avatars").createSignedUrl(chemin, 60 * 60);
  return data?.signedUrl ?? null;
}

export async function retirerPhoto(chemin: string) {
  await supabase()?.storage.from("avatars").remove([chemin]);
}
