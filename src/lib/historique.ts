// Historique des discussions avec l'assistant : visible par le parent seul
// (règles RLS de supabase/schema.sql). Toutes les fonctions échouent en silence :
// l'assistant doit continuer à répondre même si la sauvegarde échoue.
import { supabase } from "./supabase";
import { titreConversation } from "@/core/compte";

export interface Conversation {
  id: string;
  titre: string;
  maj_le: string;
}
export interface MessageSauve {
  role: "user" | "muna";
  texte: string;
  sources: string[];
  danger: boolean;
}

export async function creerConversation(userId: string, question: string): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb
    .from("conversations")
    .insert({ user_id: userId, titre: titreConversation(question) })
    .select("id")
    .single();
  return data?.id ?? null;
}

export async function ajouterMessages(userId: string, conversationId: string, msgs: MessageSauve[]) {
  const sb = supabase();
  if (!sb) return;
  await sb.from("messages").insert(
    msgs.map((m) => ({ ...m, user_id: userId, conversation_id: conversationId })),
    { defaultToNull: false }, // un champ absent prend la valeur par défaut, pas null
  );
  await sb
    .from("conversations")
    .update({ maj_le: new Date().toISOString() })
    .eq("id", conversationId);
}

export async function listerConversations(): Promise<Conversation[]> {
  const sb = supabase();
  if (!sb) return [];
  const { data } = await sb
    .from("conversations")
    .select("id, titre, maj_le")
    .order("maj_le", { ascending: false })
    .limit(50);
  return data ?? [];
}

export async function chargerMessages(conversationId: string): Promise<MessageSauve[]> {
  const sb = supabase();
  if (!sb) return [];
  const { data } = await sb
    .from("messages")
    .select("role, texte, sources, danger")
    .eq("conversation_id", conversationId)
    .order("id");
  return (data as MessageSauve[]) ?? [];
}

export async function supprimerConversation(id: string) {
  await supabase()?.from("conversations").delete().eq("id", id);
}

export async function supprimerTout(userId: string) {
  await supabase()?.from("conversations").delete().eq("user_id", userId);
}
