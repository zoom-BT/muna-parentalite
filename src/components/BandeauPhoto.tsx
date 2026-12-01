import type { ReactNode } from "react";

// En-tête de page sur photo réelle, avec un dégradé indigo à gauche pour que le
// texte blanc reste lisible quelle que soit l'image.
export function BandeauPhoto({
  src,
  position = "center",
  credit,
  className = "",
  children,
}: {
  src: string;
  position?: string; // valeur CSS object-position, ex. « right 30% »
  credit: string;
  className?: string; // ex. hauteur minimale
  children: ReactNode;
}) {
  return (
    <section className={`relative flex flex-col justify-center overflow-hidden rounded-3xl bg-ink shadow-sm ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/75 to-ink/10" />
      <div className="relative px-6 py-8 text-white sm:px-8 sm:py-10">{children}</div>
      <span className="absolute bottom-2 right-2 max-w-[70%] truncate rounded-full bg-ink/60 px-2 py-0.5 text-[10px] font-semibold text-white">
        {credit}
      </span>
    </section>
  );
}
