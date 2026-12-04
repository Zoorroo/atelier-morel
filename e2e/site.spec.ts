import { expect, test } from "@playwright/test";
import { rmSync } from "node:fs";

test.beforeAll(() => {
  rmSync("data/leads.json", { force: true });
});

test("l’accueil présente le manifeste et trois projets", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Des maisons qui tiennent au paysage");
  await expect(page.getByRole("heading", { name: "Maison des Quatre Vents" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Grange Vuillet" })).toBeVisible();
  await expect(page.getByRole("note")).toContainText("Projet démo");
  await page.getByRole("link", { name: "Voir les projets" }).click();
  await expect(page).toHaveURL(/\/projets$/);
});

test("le filtre réhabilitation ne garde que les bonnes études", async ({ page }) => {
  await page.goto("/projets?type=rehabilitation");
  await expect(page.getByRole("heading", { name: "Grange Vuillet" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fruitière de Seynod" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Maison des Quatre Vents" })).toHaveCount(0);
});

test("une fiche projet montre le plan, les chiffres et la visionneuse", async ({ page }) => {
  await page.goto("/projets/maison-des-quatre-vents");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Maison des Quatre Vents");
  await expect(page.getByText("720–860 k€")).toBeVisible();
  await expect(page.getByRole("img", { name: /Plan de Maison des Quatre Vents/ })).toBeVisible();
  await page.getByRole("button", { name: "Vue 1" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("la démarche compte quatre étapes et l’atelier trois associés", async ({ page }) => {
  await page.goto("/demarche");
  await expect(page.getByRole("heading", { name: "La rencontre" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "L’esquisse" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Le projet" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Le chantier" })).toBeVisible();
  await page.goto("/atelier");
  await expect(page.getByRole("heading", { name: "Camille Morel" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Inès Vallot" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Marc Chenal" })).toBeVisible();
  await page.goto("/journal/lire-un-plan");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lire un plan");
});

test("le formulaire qualifie une demande et l’admin la liste", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("radio", { name: /Maison individuelle/ }).check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByRole("radio", { name: /400\s?000 à 800\s?000/ }).check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByRole("radio", { name: /12 à 24 mois/ }).check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Commune et département").fill("Talloires, Haute-Savoie");
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByRole("radio", { name: /propriétaires/ }).check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Nom", { exact: true }).fill("Camille Test");
  await page.getByLabel("Adresse électronique").fill("camille@example.com");
  await page.getByLabel(/Message/).fill("Une maison sur la pente, face au lac.");
  await page.getByRole("button", { name: "Envoyer la demande" }).click();
  await expect(page.getByRole("status")).toContainText("entre dans le champ");

  await page.goto("/admin");
  await page.getByLabel("Mot de passe").fill("morel-demo");
  await page.getByRole("button", { name: "Entrer" }).click();
  await expect(page.getByRole("heading", { name: "Demandes" })).toBeVisible();
  await expect(page.getByRole("cell", { name: /Camille Test/ })).toBeVisible();
});

test("l’api refuse une demande incomplète", async ({ request }) => {
  const response = await request.post("/api/leads", {
    data: { projectType: "maison" },
    headers: { accept: "application/json" },
  });
  expect(response.status()).toBe(400);
});

test("l’accueil reste lisible sur mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Votre projet" })).toBeVisible();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Démarche" })).toBeVisible();
});
