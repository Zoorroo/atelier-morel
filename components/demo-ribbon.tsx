export function DemoRibbon() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <p
        role="note"
        className="flex items-center gap-3 rounded-full bg-ink py-1 pr-4 pl-1 text-[11px] uppercase tracking-[0.08em] text-bg"
      >
        <span className="rounded-full bg-badge px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-ink">
          Projet démo
        </span>
        <span className="hidden sm:inline">Client fictif · site conçu par Wayno</span>
        <span className="sm:hidden">Client fictif · par Wayno</span>
      </p>
    </div>
  );
}
