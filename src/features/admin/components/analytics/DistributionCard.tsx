type DistributionKind = "status" | "priority";

const getEntries = (value: unknown): [string, number][] | null => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const entries: [string, number][] = [];

  for (const [label, count] of Object.entries(value)) {
    if (typeof count !== "number" || !Number.isFinite(count)) {
      return null;
    }

    entries.push([label, count]);
  }

  if (entries.length === 0) {
    return null;
  }

  return entries;
};

const getBarColor = (kind: DistributionKind, label: string): string => {
  const normalizedLabel = label.toUpperCase();

  if (kind === "status") {
    if (normalizedLabel.includes("CONVERT")) return "bg-emerald-300";
    if (normalizedLabel.includes("LOST")) return "bg-rose-300";
    if (normalizedLabel.includes("CONTACT")) return "bg-blue-300";
    if (normalizedLabel.includes("NEW")) return "bg-cyan-300";
    return "bg-slate-300";
  }

  if (normalizedLabel.includes("HIGH")) return "bg-amber-300";
  if (normalizedLabel.includes("MEDIUM")) return "bg-sky-300";
  if (normalizedLabel.includes("UNASSESSED")) return "bg-slate-400";
  return "bg-violet-300";
};

const DistributionCard = ({
  title,
  description,
  value,
  kind,
}: {
  title: string;
  description: string;
  value: unknown;
  kind: DistributionKind;
}) => {
  const entries = getEntries(value);
  const maxValue = entries
    ? Math.max(...entries.map(([, count]) => count), 1)
    : 1;
  const fallback =
    value === undefined ? null : JSON.stringify(value, null, 2);

  return (
    <section className="rounded-xl border border-white/10 bg-[#101b2b]/85 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
        <span
          aria-hidden="true"
          className="mt-1 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.7)]"
        />
      </div>

      {entries ? (
        <ul className="mt-6 space-y-5">
          {entries.map(([label, count]) => {
            const percentage = Math.max(
              0,
              Math.min(100, (count / maxValue) * 100),
            );

            return (
              <li key={label}>
                <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                  <span className="flex min-w-0 items-center gap-2.5 text-slate-300">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 rounded-full ${getBarColor(kind, label)}`}
                    />
                    <span className="truncate">{label}</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-slate-100">
                    {count.toLocaleString()}
                  </span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
                  role="img"
                  aria-label={`${label}: ${count.toLocaleString()}`}
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${getBarColor(kind, label)}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : fallback ? (
        <pre className="mt-5 max-h-56 overflow-auto rounded-xl border border-white/[0.06] bg-[#080f1c]/70 p-4 text-xs leading-5 text-slate-400">
          {fallback}
        </pre>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-500">
          No distribution data returned.
        </p>
      )}
    </section>
  );
};

export default DistributionCard;
