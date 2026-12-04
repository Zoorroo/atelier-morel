import { renderPlan } from "@/lib/plans";

export function FloorPlan({ id, label }: { id: string; label: string }) {
  return (
    <figure className="mt-8 border border-line bg-plan">
      <div
        role="img"
        aria-label={label}
        className="frame"
        dangerouslySetInnerHTML={{ __html: renderPlan(id) }}
      />
    </figure>
  );
}
