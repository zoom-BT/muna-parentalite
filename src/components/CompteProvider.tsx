"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase, comptesActifs } from "@/lib/supabase";
import {
  normaliserTelephone,
  identifiantDepuisTelephone,
  pinValide,
  fusionnerProgressions,
} from "@/core/compte";
import type { Progression } from "@/core/microlearning";
import { preparerPhoto, envoyerPhoto, urlPhoto, retirerPhoto } from "@/lib/photo";

export interface Profil {
  prenom: string | null;
  commune: string | null;
  langue: string;
  sauvegarde_historique: boolean;
  photo_path?: string | null;
}

interface Ctx {
  actif: boolean; // comptes configurés (clés Supabase présentes)
  pret: boolean; // session vérifiée
  user: User | null;
  profil: Profil | null;
  connexion: (tel: string, pin: string, partage: boolean) => Promise<string | null>;
  inscription: (
    tel: string,
    pin: string,
    infos: { prenom?: string; commune?: string; langue: string },
    partage: boolean,
  ) => Promise<string | null>;
  deconnexion: () => Promise<void>;
  majProfil: (p: Partial<Profil>) => Promise<void>;
  progression: Progression;
  enregistrerProgression: (p: Progression) => void;
  photoUrl: string | null;
  changerPhoto: (f: File) => Promise<string | null>;
  supprimerPhoto: () => Promise<void>;
}

const CompteContext = createContext<Ctx | null>(null);
const CLE_LOCALE = "muna:progression";
const CLE_PARTAGE = "muna:appareil-partage";
const INACTIVITE_MS = 15 * 60 * 1000; // appareil partagé : déconnexion après 15 min

function lireLocale(): Progression {
  try {
    return JSON.parse(localStorage.getItem(CLE_LOCALE) || "{}");
  } catch {
    return {};
  }
}
function ecrireLocale(p: Progression) {
  try {
    localStorage.setItem(CLE_LOCALE, JSON.stringify(p));
  } catch {}
}

const MESSAGES_ERREUR: Record<string, string> = {
  "Invalid login credentials": "Numéro ou code PIN incorrect.",
  "User already registered": "Ce numéro a déjà un compte : connecte-toi.",
};

export function CompteProvider({ children }: { children: React.ReactNode }) {
  const [pret, setPret] = useState(!comptesActifs);
  const [user, setUser] = useState<User | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [progression, setProgression] = useState<Progression>({});
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Progression de l'appareil (mode invité) au démarrage
  useEffect(() => setProgression(lireLocale()), []);

  // À la connexion : charge le profil et rattache la progression de l'appareil
  const chargerCompte = useCallback(async (u: User) => {
    const sb = supabase();
    if (!sb) return;
    const [{ data: p }, { data: prog }] = await Promise.all([
      sb.from("profils").select("*").eq("id", u.id).maybeSingle(),
      sb.from("progressions").select("donnees").eq("user_id", u.id).maybeSingle(),
    ]);
    setProfil(p ?? { prenom: null, commune: null, langue: "fr", sauvegarde_historique: true });
    setPhotoUrl(p?.photo_path ? await urlPhoto(p.photo_path) : null);
    const fusion = fusionnerProgressions(lireLocale(), (prog?.donnees as Progression) ?? {});
    setProgression(fusion);
    ecrireLocale(fusion);
    await sb.from("progressions").upsert({ user_id: u.id, donnees: fusion, maj_le: new Date().toISOString() });
  }, []);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      setPret(true);
      if (u) chargerCompte(u);
    });
    const { data: abo } = sb.auth.onAuthStateChange((evt, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (evt === "SIGNED_IN" && u) chargerCompte(u);
      if (evt === "SIGNED_OUT") setProfil(null);
    });
    return () => abo.subscription.unsubscribe();
  }, [chargerCompte]);

  const deconnexion = useCallback(async () => {
    const sb = supabase();
    await sb?.auth.signOut();
    setUser(null);
    setProfil(null);
    setPhotoUrl(null);
    try {
      // Appareil partagé : on n'y laisse ni progression ni historique
      if (localStorage.getItem(CLE_PARTAGE) === "1") {
        localStorage.removeItem(CLE_LOCALE);
        setProgression({});
      }
      localStorage.removeItem(CLE_PARTAGE);
    } catch {}
  }, []);

  // Déconnexion automatique après inactivité sur un appareil partagé
  useEffect(() => {
    if (!user) return;
    let partage = false;
    try {
      partage = localStorage.getItem(CLE_PARTAGE) === "1";
    } catch {}
    if (!partage) return;
    const relancer = () => {
      if (minuterie.current) clearTimeout(minuterie.current);
      minuterie.current = setTimeout(() => deconnexion(), INACTIVITE_MS);
    };
    const evts = ["pointerdown", "keydown", "scroll"] as const;
    evts.forEach((e) => window.addEventListener(e, relancer, { passive: true }));
    relancer();
    return () => {
      evts.forEach((e) => window.removeEventListener(e, relancer));
      if (minuterie.current) clearTimeout(minuterie.current);
    };
  }, [user, deconnexion]);

  const verifier = (tel: string, pin: string) => {
    const t = normaliserTelephone(tel);
    if (!t) return { erreur: "Numéro invalide (ex. 6XX XX XX XX)." };
    if (!/^\d{6}$/.test(pin)) return { erreur: "Le code PIN doit avoir 6 chiffres." };
    return { email: identifiantDepuisTelephone(t) };
  };
  const marquerPartage = (partage: boolean) => {
    try {
      if (partage) localStorage.setItem(CLE_PARTAGE, "1");
      else localStorage.removeItem(CLE_PARTAGE);
    } catch {}
  };

  const connexion: Ctx["connexion"] = async (tel, pin, partage) => {
    const sb = supabase();
    if (!sb) return "Comptes indisponibles.";
    const v = verifier(tel, pin);
    if (v.erreur) return v.erreur;
    marquerPartage(partage);
    const { error } = await sb.auth.signInWithPassword({ email: v.email!, password: pin });
    return error ? (MESSAGES_ERREUR[error.message] ?? error.message) : null;
  };

  const inscription: Ctx["inscription"] = async (tel, pin, infos, partage) => {
    const sb = supabase();
    if (!sb) return "Comptes indisponibles.";
    const v = verifier(tel, pin);
    if (v.erreur) return v.erreur;
    if (!pinValide(pin)) return "Choisis un code moins simple (pas 123456 ni 000000).";
    marquerPartage(partage);
    const { data, error } = await sb.auth.signUp({
      email: v.email!,
      password: pin,
      options: { data: { prenom: infos.prenom || null, commune: infos.commune || null, langue: infos.langue } },
    });
    if (error) return MESSAGES_ERREUR[error.message] ?? error.message;
    if (!data.session) return "Compte créé, mais la confirmation par e-mail est active dans Supabase : désactive « Confirm email ».";
    return null;
  };

  const majProfil: Ctx["majProfil"] = async (p) => {
    const sb = supabase();
    if (!sb || !user) return;
    setProfil((old) => (old ? { ...old, ...p } : old));
    await sb.from("profils").update(p).eq("id", user.id);
  };

  const changerPhoto: Ctx["changerPhoto"] = async (f) => {
    if (!user) return "Connecte-toi d'abord.";
    try {
      const image = await preparerPhoto(f);
      const chemin = await envoyerPhoto(user.id, image);
      if (profil?.photo_path && profil.photo_path !== chemin) await retirerPhoto(profil.photo_path);
      await majProfil({ photo_path: chemin });
      setPhotoUrl(await urlPhoto(chemin));
      return null;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      return /bucket|not found/i.test(msg)
        ? "Stockage des photos non configuré (exécuter supabase/02-photo-profil.sql)."
        : msg || "Envoi impossible, réessaie.";
    }
  };

  const supprimerPhoto: Ctx["supprimerPhoto"] = async () => {
    if (!profil?.photo_path) return;
    await retirerPhoto(profil.photo_path);
    await majProfil({ photo_path: null });
    setPhotoUrl(null);
  };

  const enregistrerProgression = useCallback(
    (p: Progression) => {
      setProgression(p);
      ecrireLocale(p);
      const sb = supabase();
      if (sb && user) {
        sb.from("progressions")
          .upsert({ user_id: user.id, donnees: p, maj_le: new Date().toISOString() })
          .then(() => {});
      }
    },
    [user],
  );

  // Hors ligne → retour du réseau : renvoie la progression locale
  useEffect(() => {
    if (!user) return;
    const h = () => enregistrerProgression(fusionnerProgressions(lireLocale(), progression));
    window.addEventListener("online", h);
    return () => window.removeEventListener("online", h);
  }, [user, progression, enregistrerProgression]);

  return (
    <CompteContext.Provider
      value={{
        actif: comptesActifs,
        pret,
        user,
        profil,
        connexion,
        inscription,
        deconnexion,
        majProfil,
        progression,
        enregistrerProgression,
        photoUrl,
        changerPhoto,
        supprimerPhoto,
      }}
    >
      {children}
    </CompteContext.Provider>
  );
}

export function useCompte(): Ctx {
  const ctx = useContext(CompteContext);
  if (!ctx) throw new Error("useCompte doit être utilisé dans <CompteProvider>");
  return ctx;
}
