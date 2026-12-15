/** Marks anything provisional, so nobody mistakes it for final art or real data. */
export function PlaceholderBadge({ children = "Provisional" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-foreground/40 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </span>
  );
}
