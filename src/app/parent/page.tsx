"use client";

import Link from "next/link";
import { useLangue } from "@/components/LangueProvider";
import { BandeauPhoto } from "@/components/BandeauPhoto";
import { listeModules } from "@/core/programme";
import { IconMessage } from "@/components/icons";
import type { Langue } from "@/core/types";

const SUGGESTIONS: Record<Langue, string[]> = {
  fr: [
    "Mon enfant fait des colères, je fais quoi ?",
    "Comment féliciter mon enfant ?",
    "Que faire les 1000 premiers jours ?",
  ],
  en: [
    "My child throws tantrums, what do I do?",
    "How do I praise my child?",
    "What matters in the first 1000 days?",
  ],
  pidgin: [
    "My pikin di vex too much, wetin I go do?",
    "How I go praise my pikin?",
    "Wetin important for the first 1000 days?",
  ],
};

const LECONS: Record<Langue, (n: number) => string> = {
  fr: (n) => (n > 1 ? "leçons" : "leçon"),
  en: (n) => (n > 1 ? "lessons" : "lesson"),
  pidgin: (n) => (n > 1 ? "lessons" : "lesson"),
};

export default function ParentPage() {
  const { langue, t } = useLangue();
  const demander = (q: string) =>
    window.dispatchEvent(new CustomEvent("muna:ask", { detail: q }));

  return (
    <div className="flex flex-col gap-8">
      <BandeauPhoto src="/photo-a.jpg" position="center 30%" credit="Photo : UNICEF">
        <h1 className="text-3xl font-extrabold">{t.navParent}</h1>
        <p className="mt-2 max-w-xl text-white/85">{t.audienceParents}</p>
        <div className="mt-5 flex max-w-2xl flex-wrap gap-2">
          {SUGGESTIONS[langue].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => demander(q)}
              className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-left text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/30"
            >
              {q}
            </button>
          ))}
        </div>
        <p className="mt-4 inline-flex items-center gap-1 text-sm text-white/80">
          <IconMessage className="h-4 w-4" /> {t.poserQuestion}
        </p>
      </BandeauPhoto>

      {/* Cours : panneau indigo avec photo en transparence, cartes blanches en relief */}
      <section className="relative overflow-hidden rounded-3xl bg-brand-dark p-5 shadow-sm sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-dark/40 to-brand-dark/90" />
        <div className="relative">
          <h2 className="text-2xl font-extrabold text-white">{t.navApprendre}</h2>
          <hr className="ndop-rule mb-5 mt-2 w-24" />
          <div className="grid gap-4 sm:grid-cols-2">
            {listeModules().map((m) => (
              <Link
                key={m.id}
                href={`/apprendre?module=${m.id}`}
                className="group flex gap-4 rounded-2xl border-l-4 border-accent bg-surface p-4 shadow-lg transition-transform hover:-translate-y-1"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-extrabold text-white">
                  {m.numero}
                </span>
                <span className="flex-1">
                  <span className="block text-xs font-bold uppercase text-accent">
                    Module {m.numero} · {m.lecons.length} {LECONS[langue](m.lecons.length)}
                  </span>
                  <span className="block font-bold text-ink">{m.titre[langue]}</span>
                  <span className="mt-1 block text-sm text-muted">{m.resume[langue]}</span>
                  <span className="mt-2 block text-sm font-bold text-brand group-hover:underline">
                    {t.navApprendre} →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
        <span className="absolute right-2 top-2 rounded-full bg-ink/60 px-2 py-0.5 text-[10px] font-semibold text-white">
          Photo : UNICEF
        </span>
      </section>
    </div>
  );
}
