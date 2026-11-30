import type { Langue } from "../types";
import { rechercher } from "./retrieve";
import type { Passage } from "./knowledge";
import { analyserDanger, REPONSES_SENSIBLES } from "../securite";

export interface ResultatAssistant {
  reponse: string;
  sources: string[];
  danger: boolean;
}

// Délai maximal accordé à l'IA avant de répondre avec le repli local.
const DELAI_IA_MS = 12_000;

export function reponseLocale(passages: Passage[], langue: Langue): string {
  if (passages.length === 0) {
    const m: Record<Langue, string> = {
      fr: "Je ne suis pas sûr de bien comprendre. Peux-tu reformuler, par exemple : « mon enfant fait des colères » ou « comment encourager mon enfant » ? Pour une situation précise, un facilitateur Muna peut t'aider.",
      en: "I'm not sure I understand. Could you rephrase, for example: \"my child has tantrums\" or \"how to encourage my child\"? For a specific situation, a Muna facilitator can help.",
      pidgin:
        "I no sure say I understand. You fit talk am another way, like: \"my pikin di vex\" or \"how I go encourage my pikin\"? For serious matter, Muna facilitator fit help you.",
    };
    return m[langue];
  }
  return passages.map((p) => p.texte[langue]).join("\n\n");
}

/**
 * Retire la mise en forme markdown (gras, titres, puces) : les bulles web,
 * Telegram et la lecture à voix haute affichent du texte brut.
 */
export function nettoyerMarkdown(texte: string): string {
  return texte
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/(^|[\s(])\*(?!\s)([^*\n]+?)\*(?=[\s).,;:!?]|$)/gm, "$1$2")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "• ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s{2,}\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const SALUT =
  /^\s*(salut|bonjour|bonsoir|coucou|allo|all[oô]|hello|hi|hey|good\s?(morning|evening|afternoon)|jam(bo)?|asalam|as-?salam|sannu)\b/i;

function estSalutation(q: string): boolean {
  return SALUT.test(q) && q.trim().split(/\s+/).length <= 4;
}

const BIENVENUE: Record<Langue, string> = {
  fr: "Bonjour 👋 Je suis Muna, ton assistant de parentalité positive. Pose-moi une question sur ton enfant (colères, encouragement, 1000 premiers jours…) et je t'aide.",
  en: "Hi 👋 I'm Muna, your positive-parenting assistant. Ask me anything about your child (tantrums, praise, the first 1000 days…) and I'll help.",
  pidgin:
    "Hello 👋 Na me Muna, your positive-parenting assistant. Ask me anything about your pikin (vex, praise, the first 1000 days…) and I go help you.",
};

const CONSEIL_GENERAL: Record<Langue, string> = {
  fr: "Conseil général",
  en: "General advice",
  pidgin: "General advice",
};

const SYSTEME = (langue: Langue, avecContexte: boolean) =>
  `Tu es Muna, un assistant de parentalité positive au Cameroun (programme MINPROFF/UNICEF), chaleureux, bienveillant et non-jugeant. ` +
  `Réponds en ${
    langue === "fr"
      ? "français simple"
      : langue === "en"
        ? "simple English"
        : "pidgin camerounais"
  }, en tutoyant, phrases courtes, 4 à 7 lignes maximum. ` +
  `Commence par une phrase d'empathie, puis donne directement 2 à 4 conseils concrets numérotés (1. 2. 3.). ` +
  `Ne commence JAMAIS par un refus ni par « je n'ai pas assez d'informations » ; ne pose pas de liste de questions au parent. ` +
  `Texte brut uniquement : pas de markdown, pas d'astérisques, pas de titres. ` +
  `N'invente jamais de loi, de médicament ou de diagnostic ; pour un problème de santé, oriente vers un centre de santé. ` +
  (avecContexte
    ? `Appuie-toi UNIQUEMENT sur le CONTEXTE fourni (extraits du guide officiel).`
    : `Aucun extrait du guide ne correspond : commence ta réponse par « ${CONSEIL_GENERAL[langue]} : », reste dans les principes généraux de la parentalité positive (écoute, calme, encouragement, sans violence) et propose de parler à un facilitateur Muna.`);

export async function genererReponse(
  question: string,
  langue: Langue,
): Promise<ResultatAssistant> {
  if (estSalutation(question)) {
    return { reponse: BIENVENUE[langue], sources: [], danger: false };
  }

  const passages = rechercher(question, langue, 3);
  const sources = [...new Set(passages.map((p) => p.source))];

  // Cas sensibles : réponse type fixe (chaleureuse d'abord, puis alternatives,
  // puis 117 · 113 et le facilitateur). Jamais de génération libre ici.
  const danger = analyserDanger(question);
  if (danger) {
    const src =
      danger.motif === "aveu_parent"
        ? ["Guide parentalité positive MINPROFF/UNICEF, Module 8 (p. 86-92)"]
        : ["Guide parentalité positive MINPROFF/UNICEF, Module 2"];
    return { reponse: REPONSES_SENSIBLES[danger.motif][langue], sources: src, danger: true };
  }

  const cle = process.env.GROQ_API_KEY;
  if (!cle) {
    return { reponse: reponseLocale(passages, langue), sources, danger: false };
  }

  const contexte = passages
    .map((p, i) => `[${i + 1}] ${p.texte[langue]}`)
    .join("\n");
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(DELAI_IA_MS),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cle}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        temperature: 0.3,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: SYSTEME(langue, passages.length > 0) },
          {
            role: "user",
            content: `CONTEXTE:\n${contexte || "(aucun extrait)"}\n\nQUESTION: ${question}`,
          },
        ],
      }),
    });
    if (!r.ok) throw new Error(`groq ${r.status}`);
    const data = await r.json();
    const brut: string | undefined = data.choices?.[0]?.message?.content?.trim();
    if (!brut) throw new Error("réponse vide");
    return { reponse: nettoyerMarkdown(brut), sources, danger: false };
  } catch {
    return { reponse: reponseLocale(passages, langue), sources, danger: false };
  }
}
