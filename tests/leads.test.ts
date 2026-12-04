import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createSessionToken, passwordMatches, sessionTokenValid } from "@/lib/auth";
import { rateLimit, resetRateLimit } from "@/lib/leads/rate-limit";
import { leadSchema } from "@/lib/leads/schema";
import { detectRegion, scoreLead } from "@/lib/leads/score";
import { createFileStore, createMemoryStore } from "@/lib/leads/store";
import { submitLead } from "@/lib/leads/submit";
import { tokensMatch } from "@/lib/secrets";

const valid = {
  projectType: "maison",
  budget: "400-800",
  timeline: "12-24",
  location: "Talloires, Haute-Savoie",
  plotStatus: "owner",
  name: "Camille Test",
  email: "camille@example.com",
  phone: "",
  message: "Maison sur la pente.",
  company: "",
} as const;

afterEach(() => {
  resetRateLimit();
});

describe("qualification", () => {
  it("qualifie une maison en Haute-Savoie avec un budget défini", () => {
    const result = scoreLead(valid);
    expect(result.region).toBe("haute-savoie");
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(result.qualified).toBe(true);
    expect(result.reasons.length).toBeGreaterThanOrEqual(5);
  });

  it("écarte un projet hors zone, trop petit, ou sans cadre", () => {
    expect(detectRegion("Lyon")).toBe("autre");
    expect(detectRegion("Chambéry, Savoie")).toBe("savoie");
    expect(scoreLead({ ...valid, location: "Paris" }).qualified).toBe(false);
    expect(scoreLead({ ...valid, budget: "lt200" }).qualified).toBe(false);
    expect(scoreLead({ ...valid, budget: "unknown" }).qualified).toBe(false);
    expect(scoreLead({ ...valid, projectType: "autre" }).qualified).toBe(false);
    expect(scoreLead({ ...valid, projectType: "equipement", budget: "200-400" }).qualified).toBe(false);
    expect(
      scoreLead({ ...valid, projectType: "equipement", budget: "gt1500", location: "Annecy" }).qualified,
    ).toBe(true);
  });

  it("valide le schéma et refuse un email invalide", () => {
    expect(leadSchema.parse(valid).email).toBe("camille@example.com");
    const parsed = leadSchema.safeParse({ ...valid, email: "pas-un-email" });
    expect(parsed.success).toBe(false);
  });
});

describe("envoi", () => {
  it("stocke une demande qualifiée et ignore le honeypot", async () => {
    const store = createMemoryStore();
    const stored = await submitLead(valid, { ip: "10.0.0.1", store });
    expect(stored.status).toBe(200);
    if (stored.body.ok) expect(stored.body.qualified).toBe(true);
    expect(await store.list()).toHaveLength(1);

    const honeypot = await submitLead({ ...valid, company: "spam llc" }, { ip: "10.0.0.2", store });
    expect(honeypot.status).toBe(200);
    expect(await store.list()).toHaveLength(1);
  });

  it("refuse un corps invalide et limite le débit", async () => {
    const store = createMemoryStore();
    const rejected = await submitLead({ projectType: "maison" }, { ip: "10.0.0.3", store });
    expect(rejected.status).toBe(400);
    expect(await store.list()).toHaveLength(0);

    for (let count = 0; count < 3; count += 1) {
      expect(rateLimit("ip", 1_000, { limit: 3, windowMs: 10_000 }).ok).toBe(true);
    }
    expect(rateLimit("ip", 1_000, { limit: 3, windowMs: 10_000 }).ok).toBe(false);
  });

  it("relit un fichier de demandes", async () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "morel-")), "leads.json");
    const store = createFileStore(file);
    const result = await submitLead({ ...valid, location: "Thônes" }, { ip: "10.0.0.4", store });
    expect(result.status).toBe(200);
    const again = createFileStore(file);
    const leads = await again.list();
    expect(leads[0]?.location).toBe("Thônes");
    expect(leads[0]?.qualified).toBe(true);
  });
});

describe("session admin", () => {
  it("accepte le mot de passe de démonstration et un jeton signé", () => {
    expect(passwordMatches("morel-demo")).toBe(true);
    expect(passwordMatches("autre")).toBe(false);
    const token = createSessionToken(1_000);
    expect(sessionTokenValid(token, 1_000)).toBe(true);
    expect(sessionTokenValid(token, 1_000 + 13 * 60 * 60 * 1000)).toBe(false);
    expect(sessionTokenValid("v1.10.deadbeef")).toBe(false);
    expect(tokensMatch("secret", "secret")).toBe(true);
    expect(tokensMatch("secret", "autre")).toBe(false);
    expect(tokensMatch(null, "secret")).toBe(false);
  });
});
