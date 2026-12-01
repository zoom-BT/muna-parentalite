"use client";

import { useEffect, useRef, useState } from "react";
import { useCompte } from "@/components/CompteProvider";
import { useLangue } from "@/components/LangueProvider";
import { IconUser, IconTrash, IconMessage } from "@/components/icons";
import {
  listerConversations,
  supprimerConversation,
  supprimerTout,
  type Conversation,
} from "@/lib/historique";
import type { Langue } from "@/core/types";

const L: Record<Langue, Record<string, string>> = {
  fr: {
    titre: "Mon compte",
    intro: "Crée un compte pour retrouver ta progression et tes discussions avec Muna sur tous tes appareils. Tu peux aussi tout utiliser sans compte.",
    connexion: "Se connecter",
    creer: "Créer un compte",
    tel: "Numéro de téléphone",
    pin: "Code PIN (6 chiffres)",
    prenom: "Prénom ou surnom (facultatif)",
    commune: "Commune (facultatif)",
    partage: "Appareil partagé (tablette du facilitateur, téléphone de la famille) : déconnexion automatique et rien n'est gardé sur l'appareil",
    consent: "J'accepte que Muna garde ma progression et, si je le souhaite, mes discussions. Elles sont visibles par moi seul·e ; je peux tout supprimer à tout moment.",
    aucunNomEnfant: "N'écris jamais le nom de ton enfant.",
    bonjour: "Bonjour",
    deconnexion: "Se déconnecter",
    sauvegarde: "Garder l'historique de mes discussions",
    historique: "Mes discussions avec Muna",
    vide: "Aucune discussion enregistrée.",
    ouvrir: "Ouvrir",
    toutSupprimer: "Supprimer tout l'historique",
    confirmer: "Supprimer définitivement tout l'historique ?",
    prive: "Visible par toi seul·e : ni le facilitateur, ni l'équipe Muna, ni le ministère ne peuvent lire tes discussions.",
    photo: "Ajouter ou changer ma photo",
    changer: "Photo",
    retirer: "Retirer la photo",
    inactif: "Les comptes seront activés pendant le pilote. En attendant, Muna fonctionne sans compte : ta progression reste sur cet appareil.",
  },
  en: {
    titre: "My account",
    intro: "Create an account to keep your progress and your chats with Muna on all your devices. You can also use everything without an account.",
    connexion: "Sign in",
    creer: "Create an account",
    tel: "Phone number",
    pin: "PIN code (6 digits)",
    prenom: "First name or nickname (optional)",
    commune: "Town (optional)",
    partage: "Shared device (facilitator tablet, family phone): automatic sign-out and nothing kept on the device",
    consent: "I agree that Muna keeps my progress and, if I wish, my chats. Only I can see them; I can delete everything at any time.",
    aucunNomEnfant: "Never write your child's name.",
    bonjour: "Hello",
    deconnexion: "Sign out",
    sauvegarde: "Keep my chat history",
    historique: "My chats with Muna",
    vide: "No saved chats.",
    ouvrir: "Open",
    toutSupprimer: "Delete all history",
    confirmer: "Permanently delete all history?",
    prive: "Only you can see it: not the facilitator, not the Muna team, not the ministry.",
    photo: "Add or change my photo",
    changer: "Photo",
    retirer: "Remove photo",
    inactif: "Accounts will be switched on during the pilot. Meanwhile Muna works without an account: your progress stays on this device.",
  },
  pidgin: {
    titre: "My account",
    intro: "Make account so you go find your progress and your talk with Muna for all your phone. You fit use everything without account too.",
    connexion: "Enter",
    creer: "Make account",
    tel: "Phone number",
    pin: "PIN code (6 number)",
    prenom: "Name or nickname (no be by force)",
    commune: "Town (no be by force)",
    partage: "Phone or tablet wey plenty people di use: e go comot you automatic, nothing go stay for the phone",
    consent: "I agree make Muna keep my progress and, if I want, my talk. Na only me fit see am; I fit delete everything any time.",
    aucunNomEnfant: "No ever write your pikin yi name.",
    bonjour: "Hello",
    deconnexion: "Comot",
    sauvegarde: "Keep my talk history",
    historique: "My talk with Muna",
    vide: "No talk wey you save.",
    ouvrir: "Open",
    toutSupprimer: "Delete all history",
    confirmer: "Delete all history for good?",
    prive: "Na only you fit see am: no be facilitator, no be Muna team, no be ministry.",
    photo: "Put or change my picture",
    changer: "Picture",
    retirer: "Remove picture",
    inactif: "Account go start for the pilot. For now Muna di work without account: your progress dey for this phone.",
  },
};

function Formulaire({ l }: { l: Record<string, string> }) {
  const { connexion, inscription } = useCompte();
  const { langue } = useLangue();
  const [mode, setMode] = useState<"connexion" | "creer">("connexion");
  const [tel, setTel] = useState("");
  const [pin, setPin] = useState("");
  const [prenom, setPrenom] = useState("");
  const [commune, setCommune] = useState("");
  const [partage, setPartage] = useState(false);
  const [consent, setConsent] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function valider(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnvoi(true);
    const err =
      mode === "connexion"
        ? await connexion(tel, pin, partage)
        : await inscription(tel, pin, { prenom, commune, langue }, partage);
    setEnvoi(false);
    if (err) setErreur(err);
  }

  const champ = "w-full rounded-xl border border-soft bg-cream px-4 py-3 text-base outline-none focus:border-brand";
  return (
    <form onSubmit={valider} className="flex flex-col gap-4 rounded-3xl border border-soft bg-surface p-5 shadow-sm">
      <div className="flex gap-2" role="tablist">
        {(["connexion", "creer"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-bold ${
              mode === m ? "bg-brand text-white" : "bg-soft text-ink"
            }`}
          >
            {l[m]}
          </button>
        ))}
      </div>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        {l.tel}
        <input className={champ} type="tel" inputMode="tel" autoComplete="tel" placeholder="6XX XX XX XX" value={tel} onChange={(e) => setTel(e.target.value)} required />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        {l.pin}
        <input
          className={champ}
          type="password"
          inputMode="numeric"
          pattern="\d{6}"
          maxLength={6}
          autoComplete={mode === "connexion" ? "current-password" : "new-password"}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          required
        />
      </label>

      {mode === "creer" && (
        <>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            {l.prenom}
            <input className={champ} value={prenom} onChange={(e) => setPrenom(e.target.value)} maxLength={40} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            {l.commune}
            <input className={champ} value={commune} onChange={(e) => setCommune(e.target.value)} maxLength={60} />
          </label>
          <p className="text-xs text-muted">{l.aucunNomEnfant}</p>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1 h-4 w-4" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
            <span>{l.consent}</span>
          </label>
        </>
      )}

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1 h-4 w-4" checked={partage} onChange={(e) => setPartage(e.target.checked)} />
        <span>{l.partage}</span>
      </label>

      {erreur && (
        <p role="alert" className="rounded-xl bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">
          {erreur}
        </p>
      )}

      <button
        type="submit"
        disabled={envoi || (mode === "creer" && !consent)}
        className="rounded-full bg-brand px-5 py-3 font-bold text-white disabled:opacity-50"
      >
        {envoi ? "…" : l[mode]}
      </button>
    </form>
  );
}

function Avatar({ l }: { l: Record<string, string> }) {
  const { photoUrl, changerPhoto, supprimerPhoto } = useCompte();
  const entree = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function choisir(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setEnvoi(true);
    setErreur(await changerPhoto(f));
    setEnvoi(false);
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => entree.current?.click()}
        aria-label={l.photo}
        title={l.photo}
        className="relative h-16 w-16 overflow-hidden rounded-full bg-brand/10 text-brand ring-2 ring-accent ring-offset-2 ring-offset-surface"
      >
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <IconUser className="mx-auto h-8 w-8" />
        )}
        <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-0.5 text-[10px] font-bold text-white">
          {envoi ? "…" : l.changer}
        </span>
      </button>
      <input ref={entree} type="file" accept="image/*" className="hidden" onChange={choisir} />
      {photoUrl && !envoi && (
        <button type="button" onClick={supprimerPhoto} className="text-[11px] font-semibold text-danger hover:underline">
          {l.retirer}
        </button>
      )}
      {erreur && (
        <p role="alert" className="max-w-[10rem] text-center text-[11px] font-semibold text-danger">
          {erreur}
        </p>
      )}
    </div>
  );
}

function EspaceConnecte({ l }: { l: Record<string, string> }) {
  const { user, profil, deconnexion, majProfil } = useCompte();
  const [convs, setConvs] = useState<Conversation[]>([]);

  useEffect(() => {
    listerConversations().then(setConvs);
  }, []);

  const ouvrir = (id: string) =>
    window.dispatchEvent(new CustomEvent("muna:ouvrir-conversation", { detail: id }));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-soft bg-surface p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <Avatar l={l} />
          <div>
            <p className="text-lg font-extrabold">
              {l.bonjour} {profil?.prenom ?? ""}
            </p>
            <p className="text-sm text-muted">
              +{user?.email?.split("@")[0]}
              {profil?.commune ? ` · ${profil.commune}` : ""}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={deconnexion}
          className="rounded-full border-2 border-ink px-5 py-2 text-sm font-bold text-ink hover:bg-soft"
        >
          {l.deconnexion}
        </button>
      </div>

      <section className="flex flex-col gap-3 rounded-3xl border border-soft bg-surface p-5 shadow-sm">
        <h2 className="text-xl font-extrabold">{l.historique}</h2>
        <p className="text-sm text-muted">{l.prive}</p>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            className="h-4 w-4"
            checked={profil?.sauvegarde_historique ?? true}
            onChange={(e) => majProfil({ sauvegarde_historique: e.target.checked })}
          />
          {l.sauvegarde}
        </label>

        {convs.length === 0 ? (
          <p className="text-sm text-muted">{l.vide}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-soft">
            {convs.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <IconMessage className="h-5 w-5 shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.titre}</p>
                  <p className="text-xs text-muted">{new Date(c.maj_le).toLocaleString()}</p>
                </div>
                <button type="button" onClick={() => ouvrir(c.id)} className="rounded-full bg-soft px-3 py-1 text-xs font-bold">
                  {l.ouvrir}
                </button>
                <button
                  type="button"
                  aria-label="Supprimer"
                  onClick={async () => {
                    await supprimerConversation(c.id);
                    setConvs((cs) => cs.filter((x) => x.id !== c.id));
                  }}
                  className="rounded-full p-2 text-danger hover:bg-danger/10"
                >
                  <IconTrash className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {convs.length > 0 && (
          <button
            type="button"
            onClick={async () => {
              if (!user || !window.confirm(l.confirmer)) return;
              await supprimerTout(user.id);
              setConvs([]);
            }}
            className="self-start rounded-full px-4 py-2 text-sm font-bold text-danger hover:bg-danger/10"
          >
            {l.toutSupprimer}
          </button>
        )}
      </section>
    </div>
  );
}

export default function ComptePage() {
  const { actif, pret, user } = useCompte();
  const { langue } = useLangue();
  const l = L[langue];

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <h1 className="text-3xl font-extrabold text-ink">{l.titre}</h1>
      {!actif ? (
        <p className="rounded-3xl bg-surface p-5 text-ink">{l.inactif}</p>
      ) : !pret ? (
        <p className="text-muted">…</p>
      ) : user ? (
        <EspaceConnecte l={l} />
      ) : (
        <>
          <p className="text-ink/80">{l.intro}</p>
          <Formulaire l={l} />
        </>
      )}
    </div>
  );
}
