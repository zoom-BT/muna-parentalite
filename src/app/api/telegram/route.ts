import { NextResponse } from "next/server";
import { genererReponse } from "@/core/rag/generer";
import { RESSOURCES_URGENCE } from "@/core/securite";
import type { Langue } from "@/core/types";

// Laisse le temps à l'IA (12 s max) puis au repli local, sans coupure Vercel.
export const maxDuration = 30;

// Webhook Telegram serverless : Telegram appelle cette route à chaque message.
// Toujours disponible (pas de processus à maintenir). Même cerveau que le web.

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SECRET = process.env.TELEGRAM_WEBHOOK_SECRET; // optionnel
const TG = TOKEN ? `https://api.telegram.org/bot${TOKEN}` : "";
const SITE = process.env.MUNA_SITE_URL || "https://muna-parentalite.vercel.app";
const LANGUES: Langue[] = ["fr", "en", "pidgin"];
const langues = new Map<number, Langue>(); // best-effort (instance chaude)

// Boutons du clavier (A3)
const B = {
  question: "❓ Poser une question",
  apprendre: "📚 Apprendre",
  ecouter: "🔊 Écouter",
  langue: "🌍 Langue",
  urgence: "🆘 Aide urgente 117 · 113",
};
const CHOIX_LANGUE: Record<string, Langue> = {
  "🇫🇷 Français": "fr",
  "🇬🇧 English": "en",
  "🇨🇲 Pidgin": "pidgin",
};

const CLAVIER = {
  keyboard: [
    [{ text: B.question }, { text: B.apprendre }],
    [{ text: B.ecouter }, { text: B.langue }],
    [{ text: B.urgence }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};
const CLAVIER_LANGUE = {
  keyboard: [Object.keys(CHOIX_LANGUE).map((text) => ({ text }))],
  resize_keyboard: true,
  one_time_keyboard: true,
};

const ACCUEIL =
  "Bonjour, je suis Muna, ton assistant de parentalité positive.\n\n" +
  "Pose-moi ta question en message, par exemple : « Mon enfant fait des colères, je fais quoi ? »\n\n" +
  "Les boutons en bas t'aident aussi : apprendre, écouter, changer de langue, ou demander une aide urgente.";

const AIDE =
  "Écris simplement ta question sur ton enfant, Muna te répond à partir du programme officiel de parentalité positive (MINPROFF · UNICEF).\n\n" +
  "/langue fr · /langue en · /langue pidgin pour changer de langue.\n" +
  "En cas de danger pour un enfant : Police 117 · Gendarmerie 113.";

const INDISPONIBLE =
  "Je suis momentanément indisponible, réessaie dans quelques minutes. En cas de danger : Police 117 · Gendarmerie 113.";

async function envoyer(chatId: number, texte: string, clavier: object = CLAVIER) {
  await fetch(`${TG}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: texte,
      reply_markup: clavier,
      disable_web_page_preview: true,
    }),
  });
}

async function traiter(chatId: number, texte: string) {
  if (texte === "/start") return envoyer(chatId, ACCUEIL);
  if (texte === "/aide" || texte === "/help") return envoyer(chatId, AIDE);

  if (texte.startsWith("/langue")) {
    const l = texte.split(/\s+/)[1] as Langue;
    if (LANGUES.includes(l)) {
      langues.set(chatId, l);
      return envoyer(chatId, `Langue : ${l}`);
    }
    return envoyer(chatId, "Choisis ta langue :", CLAVIER_LANGUE);
  }
  if (texte === B.langue) return envoyer(chatId, "Choisis ta langue :", CLAVIER_LANGUE);
  if (CHOIX_LANGUE[texte]) {
    langues.set(chatId, CHOIX_LANGUE[texte]);
    return envoyer(chatId, `✅ ${texte}`);
  }

  const langue = langues.get(chatId) || "fr";
  if (texte === B.urgence) return envoyer(chatId, RESSOURCES_URGENCE[langue]);
  if (texte === B.question) {
    return envoyer(
      chatId,
      "Écris ta question en un message. Par exemple :\n• Mon enfant fait des colères, que faire ?\n• Comment encourager mon enfant ?\n• Mon ado ne m'écoute plus.",
    );
  }
  if (texte === B.apprendre) {
    return envoyer(
      chatId,
      `Le programme en micro-leçons (messages courts + quiz), même hors ligne :\n${SITE}/apprendre`,
    );
  }
  if (texte === B.ecouter) {
    return envoyer(
      chatId,
      `Les leçons et épisodes audio, à écouter sans savoir lire :\n${SITE}/podcast`,
    );
  }

  const res = await genererReponse(texte, langue);
  let out = res.reponse;
  if (res.sources?.length) out += `\n\n📖 Source : ${res.sources.join(" · ")}`;
  return envoyer(chatId, out);
}

export async function POST(req: Request) {
  if (!TOKEN) return NextResponse.json({ ok: false });
  if (SECRET && req.headers.get("x-telegram-bot-api-secret-token") !== SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = await req.json().catch(() => null);
  const msg = update?.message;
  if (!msg?.chat?.id || typeof msg.text !== "string") {
    return NextResponse.json({ ok: true });
  }
  const chatId: number = msg.chat.id;

  try {
    await traiter(chatId, msg.text.trim());
  } catch {
    // Message de secours : le parent n'est jamais laissé sans réponse.
    await envoyer(chatId, INDISPONIBLE).catch(() => {});
  }
  // Toujours 200, sinon Telegram renvoie le même message en boucle.
  return NextResponse.json({ ok: true });
}

// Vérification de santé (surveillance) : GET /api/telegram
export async function GET() {
  return NextResponse.json({ ok: true, bot: Boolean(TOKEN) });
}
