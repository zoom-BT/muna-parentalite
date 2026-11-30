// Règles des comptes parents (cahier des charges §12.6 bis), sans dépendance :
// connexion par numéro de téléphone + code PIN à 6 chiffres, sans e-mail ni SMS.
import type { Progression } from "./microlearning";

/** Normalise un numéro camerounais : 6XXXXXXXX ou 2XXXXXXXX, avec ou sans +237. */
export function normaliserTelephone(brut: string): string | null {
  let d = brut.replace(/\D/g, "");
  if (d.startsWith("00237")) d = d.slice(5);
  else if (d.startsWith("237") && d.length === 12) d = d.slice(3);
  if (!/^[26]\d{8}$/.test(d)) return null;
  return "237" + d;
}

/** Identifiant technique de connexion dérivé du téléphone (jamais affiché). */
export function identifiantDepuisTelephone(tel237: string): string {
  return `${tel237}@parents.muna.app`;
}

export function pinValide(pin: string): boolean {
  return /^\d{6}$/.test(pin) && !/^(\d)\1{5}$/.test(pin) && pin !== "123456" && pin !== "654321";
}

/** Fusionne deux progressions (appareil + compte) sans rien perdre. */
export function fusionnerProgressions(a: Progression, b: Progression): Progression {
  const res: Progression = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const faites = new Set([...(a[id]?.leconsFaites ?? []), ...(b[id]?.leconsFaites ?? [])]);
    res[id] = { leconsFaites: [...faites] };
  }
  return res;
}

/** Titre court d'une conversation, tiré de la première question. */
export function titreConversation(question: string): string {
  const t = question.trim().replace(/\s+/g, " ");
  return t.length <= 60 ? t : t.slice(0, 57).trimEnd() + "…";
}
