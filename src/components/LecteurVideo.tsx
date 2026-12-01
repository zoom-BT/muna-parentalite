"use client";

import { useState } from "react";

// Lecteur YouTube « léger » : seule une miniature (~15 Ko) est chargée ;
// le lecteur YouTube (plusieurs Mo) n'est chargé que si le parent appuie sur Lire.
// youtube-nocookie : pas de cookie publicitaire tant que la vidéo n'est pas lue.
export function LecteurVideo({ id, titre, labelLire }: { id: string; titre: string; labelLire: string }) {
  const [lance, setLance] = useState(false);

  if (lance) {
    return (
      <iframe
        className="aspect-video w-full rounded-xl"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={titre}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLance(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-ink/10"
      aria-label={`${labelLire} : ${titre}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition-transform group-hover:scale-105"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/20">
        <span className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-bold text-white shadow-lg">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
          {labelLire}
        </span>
      </span>
    </button>
  );
}
