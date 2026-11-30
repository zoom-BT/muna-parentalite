import { describe, it, expect, beforeEach } from "vitest";
import { reponseLocale, nettoyerMarkdown, genererReponse } from "./generer";
import { rechercher } from "./retrieve";

describe("reponseLocale (fallback)", () => {
  it("compose une réponse à partir des passages trouvés", () => {
    const passages = rechercher("colères de mon enfant", "fr", 2);
    const txt = reponseLocale(passages, "fr");
    expect(txt.length).toBeGreaterThan(20);
    expect(txt.toLowerCase()).toMatch(/calme|limite|discipline/);
  });
  it("répond poliment quand aucun passage", () => {
    const txt = reponseLocale([], "fr");
    expect(txt.toLowerCase()).toMatch(/je ne|facilitateur|reformuler/);
  });
});

describe("nettoyerMarkdown (A5)", () => {
  it("retire gras, titres et puces markdown", () => {
    const brut = "## Conseils\n**Garde ton calme** et *respire*.\n- Nomme l'émotion\n* Pose une limite";
    const net = nettoyerMarkdown(brut);
    expect(net).not.toMatch(/\*|#/);
    expect(net).toContain("Garde ton calme et respire.");
    expect(net).toContain("• Nomme l'émotion");
    expect(net).toContain("• Pose une limite");
  });
  it("garde les listes numérotées", () => {
    expect(nettoyerMarkdown("1. Respire\n2. Parle calmement")).toBe("1. Respire\n2. Parle calmement");
  });
});

describe("genererReponse (sans clé IA)", () => {
  beforeEach(() => {
    delete process.env.GROQ_API_KEY;
  });

  it("répond aux cas de danger par la réponse type chaleureuse (A4)", async () => {
    const r = await genererReponse("Je frappe mon enfant quand il désobéit", "fr");
    expect(r.danger).toBe(true);
    expect(r.reponse).toMatch(/^Merci de l'avoir dit/);
    expect(r.reponse).toMatch(/117/);
    expect(r.sources.join(" ")).toMatch(/Module 8/);
  });

  it("répond à un tiers violent en orientant vers 117 · 113", async () => {
    const r = await genererReponse("Mon voisin frappe très fort son enfant", "fr");
    expect(r.danger).toBe(true);
    expect(r.reponse).toMatch(/^Merci de nous alerter/);
    expect(r.reponse).toMatch(/117/);
  });

  it("cite une source sur les questions de la démo", async () => {
    const coleres = await genererReponse("Mon enfant de 4 ans fait des colères, que faire ?", "fr");
    expect(coleres.sources.join(" ")).toMatch(/Module 3/);
    const ado = await genererReponse("Mon ado de 15 ans ne m'écoute plus, que faire ?", "fr");
    expect(ado.sources.length).toBeGreaterThan(0);
    expect(ado.sources.join(" ")).toMatch(/Module (7|10)/);
  });
});
