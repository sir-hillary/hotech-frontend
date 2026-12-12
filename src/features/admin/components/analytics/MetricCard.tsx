import type { LucideIcon } from "lucide-react";

import type { AnalyticsMetric, LeadAnalytics } from "../../types/analytics";

const accentStyles: Record<AnalyticsMetric["accent"], string> = {
  cyan: "border-cyan-300/15 bg-cyan-300/[0.08] text-cyan-200",
  blue: "border-blue-300/15 bg-blue-300/[0.08] text-blue-200",
  amber: "border-amber-300/15 bg-amber-300/[0.08] text-amber-200",
  emerald: "border-emerald-300/15 bg-emerald-300/[0.08] text-emerald-200",
  rose: "border-rose-300/15 bg-rose-300/[0.08] text-rose-200",
  violet: "border-violet-300/15 bg-violet-300/[0.08] text-violet-200",
};

const formatMetricValue = (value: unknown): string => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toLocaleString();
  }

  return typeof value === "string" && value.trim() ? value : "—";
};

const MetricCard = ({
  metric,
  value,
  icon: Icon,
}: {
  metric: AnalyticsMetric;
  value: LeadAnalytics[AnalyticsMetric["key"]];
  icon: LucideIcon;
}) => (
  <article className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#101b2b]/85 p-5 transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#132033] sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-400">{metric.label}</p>
        <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-50">
          {formatMetricValue(value)}
        </p>
      </div>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accentStyles[metric.accent]}`}
      >
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
      </div>
    </div>
    <p className="mt-4 border-t border-white/[0.07] pt-3 text-xs text-slate-500">
      {metric.description}
    </p>
  </article>
);

export default MetricCard;
