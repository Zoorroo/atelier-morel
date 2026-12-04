"use client";

import { useState } from "react";
import { budgets, plotStatuses, projectTypes, timelines } from "@/lib/leads/options";

const choiceSteps = [
  { name: "projectType", legend: "Quel projet souhaitez-vous nous confier ?", options: projectTypes },
  { name: "budget", legend: "Quel est le budget de travaux envisagé ?", options: budgets },
  { name: "timeline", legend: "À quel horizon imaginez-vous le chantier ?", options: timelines },
] as const;

export function ProjectForm({ initialError = false }: { initialError?: boolean }) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(
    initialError ? "Le message n’a pas pu être envoyé. Vérifiez les champs." : null,
  );
  const [done, setDone] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);

  function requireChoice(event: React.MouseEvent<HTMLButtonElement>, next: number) {
    const fieldset = event.currentTarget.closest("fieldset");
    const checked = fieldset?.querySelector<HTMLInputElement>("input:checked");
    if (!checked) {
      setError("Choisissez une réponse pour continuer.");
      return;
    }
    setError(null);
    setStep(next);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        body: new FormData(event.currentTarget),
        headers: { accept: "application/json" },
      });
      const payload = (await response.json()) as { ok?: boolean; qualified?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "Le message n’a pas pu être envoyé.");
        setPending(false);
        return;
      }
      setDone(Boolean(payload.qualified));
    } catch {
      setError("Le message n’a pas pu être envoyé.");
      setPending(false);
    }
  }

  if (done !== null) {
    return (
      <div role="status" className="max-w-xl">
        <h2 className="font-serif text-4xl font-light">Merci.</h2>
        <p className="mt-6 text-base leading-7 text-body">
          {done
            ? "Votre demande entre dans le champ de l’atelier. Nous lisons chaque message et répondons sous quelques jours."
            : "Votre demande s’éloigne du champ actuel de l’atelier — maisons et réhabilitations en Haute-Savoie et en Savoie, avec un budget de travaux défini. Nous ne pourrons pas y donner suite."}
        </p>
      </div>
    );
  }

  return (
    <form method="post" action="/api/leads" onSubmit={onSubmit} className="max-w-xl">
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="company">Société</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {choiceSteps.map((definition, index) => (
        <fieldset key={definition.name} className={`wizard-step space-y-3 border-0 p-0 ${step === index ? "is-current" : ""}`}>
          <legend className="mb-6 font-serif text-3xl leading-tight font-light md:text-4xl">{definition.legend}</legend>
          <p className="text-xs tracking-[0.14em] text-muted uppercase">Étape {index + 1} sur 6</p>
          {definition.options.map((option) => (
            <label
              key={option.value}
              className="flex min-h-11 cursor-pointer items-start gap-3 border border-line px-4 py-3 has-[:checked]:border-ink has-[:checked]:bg-white"
            >
              <input className="mt-1" type="radio" name={definition.name} value={option.value} required />
              <span>
                <span className="block text-sm">{option.label}</span>
                {"hint" in option ? <span className="mt-1 block text-[13px] text-muted">{option.hint}</span> : null}
              </span>
            </label>
          ))}
          <div className="flex gap-4 pt-4">
            {index > 0 ? (
              <button type="button" className="min-h-11 text-sm text-muted" onClick={() => setStep(index - 1)}>
                Retour
              </button>
            ) : null}
            <button type="button" className="inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg" onClick={(event) => requireChoice(event, index + 1)}>
              Continuer
            </button>
          </div>
        </fieldset>
      ))}

      <fieldset className={`wizard-step space-y-4 border-0 p-0 ${step === 3 ? "is-current" : ""}`}>
        <legend className="mb-6 font-serif text-3xl leading-tight font-light md:text-4xl">Où se situe le projet ?</legend>
        <p className="text-xs tracking-[0.14em] text-muted uppercase">Étape 4 sur 6</p>
        <label className="block text-sm" htmlFor="location">
          Commune et département
        </label>
        <input
          id="location"
          name="location"
          required
          autoComplete="address-level2"
          placeholder="Talloires, Haute-Savoie"
          className="min-h-11 w-full border border-line bg-white px-3 text-base"
        />
        <div className="flex gap-4 pt-2">
          <button type="button" className="min-h-11 text-sm text-muted" onClick={() => setStep(2)}>
            Retour
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg"
            onClick={() => {
              const input = document.querySelector<HTMLInputElement>("#location");
              if (!input || input.value.trim().length < 2) {
                setError("Indiquez la commune du projet.");
                return;
              }
              setError(null);
              setStep(4);
            }}
          >
            Continuer
          </button>
        </div>
      </fieldset>

      <fieldset className={`wizard-step space-y-3 border-0 p-0 ${step === 4 ? "is-current" : ""}`}>
        <legend className="mb-6 font-serif text-3xl leading-tight font-light md:text-4xl">Où en est le terrain ou le bâtiment ?</legend>
        <p className="text-xs tracking-[0.14em] text-muted uppercase">Étape 5 sur 6</p>
        {plotStatuses.map((option) => (
          <label key={option.value} className="flex min-h-11 cursor-pointer items-start gap-3 border border-line px-4 py-3 has-[:checked]:border-ink has-[:checked]:bg-white">
            <input className="mt-1" type="radio" name="plotStatus" value={option.value} required />
            <span className="text-sm">{option.label}</span>
          </label>
        ))}
        <div className="flex gap-4 pt-4">
          <button type="button" className="min-h-11 text-sm text-muted" onClick={() => setStep(3)}>
            Retour
          </button>
          <button type="button" className="inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg" onClick={(event) => requireChoice(event, 5)}>
            Continuer
          </button>
        </div>
      </fieldset>

      <fieldset className={`wizard-step space-y-4 border-0 p-0 ${step === 5 ? "is-current" : ""}`}>
        <legend className="mb-6 font-serif text-3xl leading-tight font-light md:text-4xl">Comment vous joindre ?</legend>
        <p className="text-xs tracking-[0.14em] text-muted uppercase">Étape 6 sur 6</p>
        <div>
          <label className="block text-sm" htmlFor="name">Nom</label>
          <input id="name" name="name" required autoComplete="name" className="mt-2 min-h-11 w-full border border-line bg-white px-3" />
        </div>
        <div>
          <label className="block text-sm" htmlFor="email">Adresse électronique</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="mt-2 min-h-11 w-full border border-line bg-white px-3" />
        </div>
        <div>
          <label className="block text-sm" htmlFor="phone">
            Téléphone <span className="text-muted">(facultatif)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="mt-2 min-h-11 w-full border border-line bg-white px-3" />
        </div>
        <div>
          <label className="block text-sm" htmlFor="message">
            Message <span className="text-muted">(facultatif)</span>
          </label>
          <textarea id="message" name="message" rows={4} className="mt-2 w-full border border-line bg-white px-3 py-2" />
        </div>
        <div className="flex gap-4 pt-2">
          <button type="button" className="min-h-11 text-sm text-muted" onClick={() => setStep(4)}>
            Retour
          </button>
          <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg disabled:opacity-60">
            {pending ? "Envoi…" : "Envoyer la demande"}
          </button>
        </div>
      </fieldset>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-accent-text">
          {error}
        </p>
      ) : null}
      <noscript>
        <style>{`.wizard-step{display:block !important}`}</style>
        <p className="mt-6 text-sm text-muted">Sans JavaScript, remplissez toutes les rubriques puis envoyez le formulaire.</p>
      </noscript>
    </form>
  );
}
