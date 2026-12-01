import type { Langue } from "@/core/types";

export interface Video {
  id: string; // identifiant YouTube
  titre: Record<Langue, string>;
  source: string; // chaîne qui publie la vidéo
  langue: string; // langue parlée dans la vidéo
}

// Vidéos d'exemple, publiques et intégrables (vérifié via oEmbed YouTube le
// 01/12/2026). En pilote, elles seront remplacées par des capsules Muna tournées
// avec des facilitateurs et des parents camerounais.
export const VIDEOS: Video[] = [
  {
    id: "0TxNypPk4eU",
    titre: {
      fr: "La famille, premier lieu de protection de l'enfant",
      en: "The family, a child's first place of protection",
      pidgin: "Family na di first place wey pikin dey safe",
    },
    source: "UNICEF Cameroon",
    langue: "Français",
  },
  {
    id: "UM3T_brpcv0",
    titre: {
      fr: "Faut-il interdire tout châtiment corporel ?",
      en: "Should all corporal punishment be banned?",
      pidgin: "Make we stop to beat pikin altogether?",
    },
    source: "TV5 Monde",
    langue: "Français",
  },
  {
    id: "uBnj6md_jDI",
    titre: {
      fr: "Le programme de parentalité positive",
      en: "The positive parenting programme",
      pidgin: "Di positive parenting programme",
    },
    source: "UNICEF Tunisie",
    langue: "Français",
  },
  {
    id: "L8B9zA8VUjk",
    titre: {
      fr: "Calmer les colères : conseils d'experts",
      en: "Expert tips for taming tantrums",
      pidgin: "How to calm pikin wey di vex",
    },
    source: "UNICEF",
    langue: "English",
  },
  {
    id: "CFiJLzuh0k0",
    titre: {
      fr: "Comment apaiser un bébé",
      en: "How to soothe a baby",
      pidgin: "How to calm small baby",
    },
    source: "UNICEF",
    langue: "English",
  },
  {
    id: "D-DE4OUhYCY",
    titre: {
      fr: "Accompagner les émotions de l'adolescent",
      en: "Helping parents navigate teenagers' emotions",
      pidgin: "How to handle teenager yi feelings",
    },
    source: "UNICEF",
    langue: "English",
  },
];
