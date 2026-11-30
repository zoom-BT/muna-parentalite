import { describe, it, expect } from "vitest";
import { analyserDanger, RESSOURCES_URGENCE, REPONSES_SENSIBLES } from "./securite";

describe("analyserDanger", () => {
  it("détecte un danger de violence/maltraitance", () => {
    expect(analyserDanger("je frappe mon enfant tous les jours")).not.toBeNull();
    expect(analyserDanger("mon mari bat les enfants")).not.toBeNull();
  });
  it("ne déclenche pas sur une question ordinaire", () => {
    expect(analyserDanger("comment féliciter mon enfant ?")).toBeNull();
    expect(analyserDanger("Mon enfant de 4 ans fait des colères, que faire ?")).toBeNull();
    expect(analyserDanger("il bat son record à l'école")).toBeNull();
  });
  it("distingue l'aveu du parent d'un danger signalé chez un tiers", () => {
    expect(analyserDanger("Je frappe mon enfant quand il désobéit")?.motif).toBe("aveu_parent");
    expect(analyserDanger("J'ai frappé ma fille hier")?.motif).toBe("aveu_parent");
    expect(analyserDanger("Je le tape quand il ment, mon fils")?.motif).toBe("aveu_parent");
    expect(analyserDanger("I di beat my pikin")?.motif).toBe("aveu_parent");
    expect(analyserDanger("Mon voisin frappe très fort son enfant")?.motif).toBe("violence_enfant");
  });
  it("détecte la détresse", () => {
    expect(analyserDanger("je n'ai plus envie de vivre")?.motif).toBe("detresse");
  });
  it("fournit des numéros d'urgence en français", () => {
    expect(RESSOURCES_URGENCE.fr).toMatch(/117/);
  });
});

describe("réponses sensibles (A4)", () => {
  const toutes = Object.entries(REPONSES_SENSIBLES).flatMap(([motif, parLangue]) =>
    Object.entries(parLangue).map(([langue, texte]) => ({ motif, langue, texte })),
  );

  it.each(toutes)("$motif/$langue contient 117 et 113", ({ texte }) => {
    expect(texte).toMatch(/117/);
    expect(texte).toMatch(/113/);
  });

  it.each(toutes)("$motif/$langue commence chaleureusement, jamais par un refus", ({ texte }) => {
    expect(texte).toMatch(/^(Merci|Thank you)/);
    expect(texte).not.toMatch(/pas assez d'informations|je ne peux pas|not enough information|I can't/i);
  });

  it("l'aveu propose des alternatives et le facilitateur", () => {
    const t = REPONSES_SENSIBLES.aveu_parent.fr;
    expect(t).toMatch(/1\.[\s\S]*\n2\./);
    expect(t).toMatch(/facilitateur/);
  });
});
