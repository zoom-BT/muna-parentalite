import { describe, it, expect } from "vitest";
import {
  normaliserTelephone,
  identifiantDepuisTelephone,
  pinValide,
  fusionnerProgressions,
  titreConversation,
} from "./compte";

describe("normaliserTelephone", () => {
  it("accepte les formats camerounais courants", () => {
    expect(normaliserTelephone("651815457")).toBe("237651815457");
    expect(normaliserTelephone("6 51 81 54 57")).toBe("237651815457");
    expect(normaliserTelephone("+237 651 815 457")).toBe("237651815457");
    expect(normaliserTelephone("00237651815457")).toBe("237651815457");
    expect(normaliserTelephone("222123456")).toBe("237222123456");
  });
  it("refuse les numéros invalides", () => {
    expect(normaliserTelephone("12345")).toBeNull();
    expect(normaliserTelephone("751815457")).toBeNull();
    expect(normaliserTelephone("")).toBeNull();
  });
  it("donne un identifiant stable", () => {
    expect(identifiantDepuisTelephone("237651815457")).toBe("237651815457@parents.muna.app");
  });
});

describe("pinValide", () => {
  it("exige 6 chiffres non triviaux", () => {
    expect(pinValide("482913")).toBe(true);
    expect(pinValide("12345")).toBe(false);
    expect(pinValide("abcdef")).toBe(false);
    expect(pinValide("000000")).toBe(false);
    expect(pinValide("123456")).toBe(false);
  });
});

describe("fusionnerProgressions", () => {
  it("garde les leçons faites des deux côtés", () => {
    const r = fusionnerProgressions(
      { m1: { leconsFaites: ["m1-l1"] } },
      { m1: { leconsFaites: ["m1-l1"] }, m2: { leconsFaites: ["m2-l1"] } },
    );
    expect(r).toEqual({ m1: { leconsFaites: ["m1-l1"] }, m2: { leconsFaites: ["m2-l1"] } });
  });
});

describe("titreConversation", () => {
  it("raccourcit les longues questions", () => {
    expect(titreConversation("Mon enfant fait des colères")).toBe("Mon enfant fait des colères");
    expect(titreConversation("x".repeat(80)).length).toBe(58);
  });
});
