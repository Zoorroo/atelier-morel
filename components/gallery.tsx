"use client";

import { useEffect, useId, useRef, useState } from "react";
import { renderPlan } from "@/lib/plans";
import { renderScene, type Scene } from "@/lib/scene";

export type GalleryItem =
  | { kind: "scene"; scene: Scene; label: string; uid: string }
  | { kind: "plan"; plan: string; label: string };

function itemMarkup(item: GalleryItem): string {
  return item.kind === "scene" ? renderScene(item.scene, item.uid) : renderPlan(item.plan);
}

export function Gallery({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const current = index === null ? undefined : items[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index === null) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
  }, [index]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setIndex(null);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {items.map((item, itemIndex) => (
          <li key={`${item.label}-${itemIndex}`}>
            <button type="button" className="block w-full text-left" onClick={() => setIndex(itemIndex)}>
              <span
                className="frame block h-36 overflow-hidden border border-line md:h-48"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: itemMarkup(item) }}
              />
              <span className="mt-2 block text-[13px] text-muted">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="w-[min(960px,calc(100%-2rem))] p-4 md:p-6"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {current ? (
          <div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 id={titleId} className="font-serif text-2xl font-light">
                {current.label}
              </h2>
              <button type="button" className="min-h-11 px-3 text-sm underline-offset-4 hover:underline" onClick={() => dialogRef.current?.close()}>
                Fermer
              </button>
            </div>
            <div
              className="frame h-[52vh] overflow-hidden border border-line"
              dangerouslySetInnerHTML={{ __html: itemMarkup(current) }}
            />
            <div className="mt-4 flex justify-between gap-4 text-sm">
              <button
                type="button"
                className="min-h-11"
                onClick={() => setIndex((value) => (value === null ? value : (value + items.length - 1) % items.length))}
              >
                Image précédente
              </button>
              <button
                type="button"
                className="min-h-11"
                onClick={() => setIndex((value) => (value === null ? value : (value + 1) % items.length))}
              >
                Image suivante
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
