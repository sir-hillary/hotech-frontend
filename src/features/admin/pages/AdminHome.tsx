import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  RefreshCw,
  TrendingUp,
  UserCheck,
  UsersRound,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { getApiErrorMessage } from "../../../api/apiError";
import DistributionCard from "../components/analytics/DistributionCard";
import MetricCard from "../components/analytics/MetricCard";
import { getLeadAnalytics } from "../services/analyticsService";
import type { AnalyticsMetric, LeadAnalytics } from "../types/analytics";

const analyticsMetrics: {
  metric: AnalyticsMetric;
  icon: LucideIcon;
}[] = [
  {
    metric: {
      key: "totalLeads",
      label: "Total leads",
      description: "All recorded leads",
      accent: "cyan",
    },
    icon: UsersRound,
  },
  {
    metric: {
      key: "qualifiedLeads",
      label: "Qualified",
      description: "Qualified opportunities",
      accent: "blue",
    },
    icon: UserCheck,
  },
  {
    metric: {
      key: "needsReview",
      label: "Needs review",
      description: "Awaiting a closer look",
      accent: "amber",
    },
    icon: ClipboardCheck,
  },
  {
    metric: {
      key: "convertedLeads",
      label: "Converted",
      description: "Successfully converted",
      accent: "emerald",
    },
    icon: BadgeCheck,
  },
  {
    metric: {
      key: "lostLeads",
      label: "Lost",
      description: "Marked as lost",
      accent: "rose",
    },
    icon: XCircle,
  },
  {
    metric: {
      key: "conversionRate",
      label: "Conversion rate",
      description: "Overall lead conversion",
      accent: "violet",
    },
    icon: TrendingUp,
  },
  {
    metric: {
      key: "leadsLast7Days",
      label: "Leads · 7 days",
      description: "Added in the last week",
      accent: "cyan",
    },
    icon: CalendarDays,
  },
  {
    metric: {
      key: "leadsLast30Days",
      label: "Leads · 30 days",
      description: "Added in the last month",
      accent: "blue",
    },
    icon: CalendarRange,
  },
];

const formatTimestamp = (value: unknown): string => {
  if (typeof value !== "string" || value.length === 0) {
    return "Not provided";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const isEmptyAnalytics = (value: unknown): boolean =>
  value === 0 || value === "0";

const LoadingOverview = () => (
  <div role="status" aria-label="Loading lead analytics" className="space-y-7">
    <span className="sr-only">Loading lead analytics…</span>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {analyticsMetrics.map(({ metric }) => (
        <div
          key={metric.key}
          aria-hidden="true"
          className="h-36 animate-pulse rounded-xl border border-white/10 bg-white/[0.035]"
        />
      ))}
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      {[0, 1].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="h-64 animate-pulse rounded-xl border border-white/10 bg-white/[0.035]"
        />
      ))}
    </div>
  </div>
);

const AdminHome = () => {
  const [analytics, setAnalytics] = useState<LeadAnalytics | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    setAnalyticsError(null);

    try {
      setAnalytics(await getLeadAnalytics());
    } catch (error: unknown) {
      setAnalyticsError(
        getApiErrorMessage(
          error,
          error instanceof Error
            ? error.message
            : "Unable to load analytics. Please try again.",
        ),
      );
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div>
      <section className="mb-7 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-200">
            Your pipeline at a glance
          </p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Lead overview
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            A live snapshot of lead quality, conversion, and recent activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Last updated
            </p>
            <p className="mt-1 text-xs tabular-nums text-slate-300">
              {analytics
                ? formatTimestamp(analytics.generatedAt)
                : "Waiting for analytics"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            disabled={loadingAnalytics}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-200/25 hover:bg-cyan-200/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loadingAnalytics ? "animate-spin" : ""}`}
            />
            {loadingAnalytics ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </section>

      {analyticsError && (
        <section
          role="alert"
          className="mb-6 flex flex-col gap-4 rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-sm font-semibold text-rose-100">
              Analytics unavailable
            </h2>
            <p className="mt-1 text-sm text-rose-100/75">{analyticsError}</p>
          </div>
          {!loadingAnalytics && (
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              className="shrink-0 rounded-lg border border-rose-200/20 px-3 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-200/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-200"
            >
              Try again
            </button>
          )}
        </section>
      )}

      {loadingAnalytics && !analytics ? (
        <LoadingOverview />
      ) : analytics ? (
        <>
          {isEmptyAnalytics(analytics.totalLeads) && (
            <section className="mb-6 rounded-2xl border border-cyan-200/10 bg-cyan-300/[0.04] px-5 py-4">
              <p className="text-sm font-medium text-slate-200">
                Your lead pipeline is clear.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Analytics returned no leads yet. Metrics below reflect the
                current response.
              </p>
            </section>
          )}

          <section
            aria-label="Lead metrics"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {analyticsMetrics.map(({ metric, icon }) => (
              <MetricCard
                key={metric.key}
                metric={metric}
                value={analytics[metric.key]}
                icon={icon}
              />
            ))}
          </section>

          <section className="mt-7 grid gap-4 lg:grid-cols-2">
            <DistributionCard
              title="Leads by status"
              description="How leads are progressing through your pipeline"
              value={analytics.byStatus}
              kind="status"
            />
            <DistributionCard
              title="Leads by priority"
              description="Distribution across assigned priority levels"
              value={analytics.byPriority}
              kind="priority"
            />
          </section>

          {typeof analytics.message === "string" &&
            analytics.message.length > 0 && (
              <p className="mt-5 text-xs leading-5 text-slate-500">
                {analytics.message}
              </p>
            )}
        </>
      ) : !loadingAnalytics ? (
        <section className="rounded-xl border border-white/10 bg-[#101b2b]/85 px-5 py-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            Analytics could not be loaded.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Retry the request to check for updated lead data.
          </p>
        </section>
      ) : null}
    </div>
  );
};

export default AdminHome;
