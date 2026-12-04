"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenu" className="mx-auto max-w-xl px-5 py-20">
      <h1 className="font-serif text-4xl font-light">La page n’a pas pu s’afficher.</h1>
      <button type="button" className="mt-8 min-h-11 bg-ink px-5 text-[13px] text-bg" onClick={() => reset()}>
        Réessayer
      </button>
    </main>
  );
}
