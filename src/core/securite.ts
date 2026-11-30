import type { Langue } from "./types";

export type MotifDanger = "detresse" | "aveu_parent" | "violence_enfant";

export interface Danger {
  niveau: "urgence";
  motif: MotifDanger;
}

// Plage des accents combinants écrite en échappements (et non en caractères
// littéraux) : robuste à l'encodage et à la minification du build.
export const normaliser = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// verbe de violence + cible enfant/famille, ou détresse explicite
const VIOLENCE =
  /\b(frappe|frappes|frapper|bat|bats|battre|tape|tapes|taper|cogne|brule|viol|abuse|abus|maltraite|tuer|beat|hit|flog)\b/;
const CIBLE = /\b(enfant|enfants|pikin|bebe|fille|fils|petits|child|children|kid|kids|daughter)\b/;
const DETRESSE =
  /\b(suicide|me tuer|plus envie de vivre|battu|battue|violee|kill myself)\b/;
// Le parent parle de ses propres gestes (« je frappe mon enfant », « I di beat my pikin »)
const AVEU =
  /\b(je|j)\s+(le |la |les |l |lui )?(ai |l ai )?(frappe|frappee|tape|bats|battu|cogne)\b|\bi\s+(di\s+|dey\s+|do\s+|don\s+)?(beat|hit|flog)\b/;

export function analyserDanger(texte: string): Danger | null {
  const t = normaliser(texte).replace(/['’]/g, " ");
  if (DETRESSE.test(t)) return { niveau: "urgence", motif: "detresse" };
  if (VIOLENCE.test(t) && CIBLE.test(t)) {
    return { niveau: "urgence", motif: AVEU.test(t) ? "aveu_parent" : "violence_enfant" };
  }
  return null;
}

export const RESSOURCES_URGENCE: Record<Langue, string> = {
  fr: "⚠️ Si un enfant est en danger, contacte tout de suite : Police 117 · Gendarmerie 113. Tu peux aussi parler à un facilitateur Muna. Tu n'es pas seul·e.",
  en: "⚠️ If a child is in danger, contact now: Police 117 · Gendarmerie 113. You can also talk to a Muna facilitator. You are not alone.",
  pidgin:
    "⚠️ If pikin dey danger, call now: Police 117 · Gendarmerie 113. You fit talk to Muna facilitator too. You no dey alone.",
};

// Réponses types des cas sensibles : chaleureuses et sans jugement d'abord,
// puis alternatives concrètes, puis 117 · 113 et le facilitateur.
// Fixes (pas de génération IA) : le ton et les numéros sont garantis.
export const REPONSES_SENSIBLES: Record<MotifDanger, Record<Langue, string>> = {
  aveu_parent: {
    fr:
      "Merci de l'avoir dit, c'est un premier pas courageux. Beaucoup de parents se sentent dépassés quand l'enfant n'écoute pas : cette frustration est normale, et tu cherches à faire mieux.\n\n" +
      "Frapper apprend la peur à l'enfant, pas le bon comportement. Voici ce qui marche mieux (discipline positive) :\n" +
      "1. Quand la colère monte, éloigne-toi un moment et respire avant de réagir.\n" +
      "2. Donne une consigne claire et calme : « Arrête de faire ça, et viens m'aider ».\n" +
      "3. Ignore les petits comportements négatifs, puis félicite l'enfant dès qu'il se calme.\n" +
      "4. Fixe quelques règles de la maison avec la famille, et explique les conséquences.\n\n" +
      "Un facilitateur Muna peut t'accompagner, sans jugement. Si l'enfant est blessé ou en danger : Police 117 · Gendarmerie 113.",
    en:
      "Thank you for saying it, that is a brave first step. Many parents feel overwhelmed when a child does not listen: that frustration is normal, and you want to do better.\n\n" +
      "Hitting teaches a child fear, not good behaviour. Here is what works better (positive discipline):\n" +
      "1. When anger rises, step away for a moment and breathe before reacting.\n" +
      "2. Give a clear, calm instruction: \"Stop doing that, and come help me\".\n" +
      "3. Ignore small negative behaviour, then praise the child as soon as they calm down.\n" +
      "4. Agree a few house rules with the family, and explain the consequences.\n\n" +
      "A Muna facilitator can support you, without judgement. If the child is hurt or in danger: Police 117 · Gendarmerie 113.",
    pidgin:
      "Thank you say you talk am, na brave first step. Plenty parents di tire when pikin no di hear: dat vex na normal, and you di try do better.\n\n" +
      "Beating di teach pikin fear, no be good behaviour. See wetin work pass (positive discipline):\n" +
      "1. When vex di rise, comot small and breathe before you react.\n" +
      "2. Talk clear and calm: \"Stop dat thing, come helep me\".\n" +
      "3. Ignore small bad behaviour, then praise pikin quick when e calm down.\n" +
      "4. Put small house rules with the family, and explain wetin go happen if e no follow.\n\n" +
      "Muna facilitator fit helep you, no judgement. If pikin don wound or e dey danger: Police 117 · Gendarmerie 113.",
  },
  violence_enfant: {
    fr:
      "Merci de nous alerter, tu as bien fait d'en parler. La sécurité de l'enfant passe en premier.\n\n" +
      "Si l'enfant est en danger maintenant, appelle tout de suite la Police 117 ou la Gendarmerie 113.\n" +
      "Tu peux aussi prévenir un facilitateur Muna, un chef de communauté ou les services sociaux, qui sauront agir.\n\n" +
      "Tu n'es pas seul·e : protéger un enfant, c'est l'affaire de toute la communauté.",
    en:
      "Thank you for alerting us, you did well to speak up. The child's safety comes first.\n\n" +
      "If the child is in danger right now, call Police 117 or Gendarmerie 113 immediately.\n" +
      "You can also tell a Muna facilitator, a community leader or social services, who know how to act.\n\n" +
      "You are not alone: protecting a child is the whole community's business.",
    pidgin:
      "Thank you say you tell we, you do well. Pikin yi safety na first.\n\n" +
      "If pikin dey danger now now, call Police 117 or Gendarmerie 113 quick.\n" +
      "You fit tell Muna facilitator, community chief or social services too, dem sabi wetin for do.\n\n" +
      "You no dey alone: for protect pikin na work for all the community.",
  },
  detresse: {
    fr:
      "Merci de me le confier. Ce que tu vis est lourd, et tu as raison d'en parler.\n\n" +
      "Si toi ou un enfant êtes en danger maintenant, appelle tout de suite la Police 117 ou la Gendarmerie 113.\n" +
      "Parle aussi à une personne de confiance ou à un facilitateur Muna : tu mérites d'être aidé·e et écouté·e.\n\n" +
      "Tu n'es pas seul·e.",
    en:
      "Thank you for telling me. What you are going through is heavy, and you are right to talk about it.\n\n" +
      "If you or a child are in danger now, call Police 117 or Gendarmerie 113 immediately.\n" +
      "Also talk to someone you trust or a Muna facilitator: you deserve help and to be heard.\n\n" +
      "You are not alone.",
    pidgin:
      "Thank you say you tell me. Wetin you di pass na heavy, and you do well for talk am.\n\n" +
      "If you or pikin dey danger now, call Police 117 or Gendarmerie 113 quick.\n" +
      "Talk to person wey you trust or Muna facilitator: you deserve helep and person wey go hear you.\n\n" +
      "You no dey alone.",
  },
};
