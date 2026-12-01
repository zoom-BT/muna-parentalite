"use client";

import { useLangue } from "@/components/LangueProvider";
import { LecteurAudio } from "@/components/LecteurAudio";
import { LecteurVideo } from "@/components/LecteurVideo";
import { EPISODES } from "@/data/podcast";
import { VIDEOS } from "@/data/videos";

export default function PodcastPage() {
  const { t, langue } = useLangue();
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h1 className="text-2xl font-extrabold text-ink">{t.podcastTitre}</h1>
        <p className="mt-1 max-w-2xl text-muted">{t.podcastIntro}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {EPISODES.map((ep) => (
          <article key={ep.id} className="rounded-2xl border border-soft bg-surface p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-accent">
              {ep.langue} · {ep.duree}
            </p>
            <h2 className="mt-1 text-lg font-bold text-ink">{ep.titre[langue]}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{ep.desc[langue]}</p>
            <div className="mt-3">
              <LecteurAudio src={ep.src} label={ep.titre[langue]} />
            </div>
          </article>
        ))}
      </div>

      <section className="mt-2">
        <h2 className="text-xl font-extrabold text-ink">{t.videosTitre}</h2>
        <p className="mt-1 max-w-2xl text-muted">{t.videosIntro}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VIDEOS.map((v) => (
          <article key={v.id} className="rounded-2xl border border-soft bg-surface p-3 shadow-sm">
            <LecteurVideo id={v.id} titre={v.titre[langue]} labelLire={t.videoLire} />
            <p className="mt-3 px-1 text-xs font-bold uppercase tracking-wide text-accent">
              {v.langue} · {v.source}
            </p>
            <h3 className="mt-1 px-1 pb-1 font-bold leading-snug text-ink">{v.titre[langue]}</h3>
          </article>
        ))}
      </div>
    </div>
  );
}
