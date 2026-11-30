import { useCallback, useEffect, useState } from "react";
import { LogOut, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiClient } from "../api/client";
import { getApiErrorMessage } from "../api/apiError";
import { useAdminAuth } from "../auth/AdminAuthContext";

interface AnalyticsResponse extends Record<string, unknown> {
  success: true;
  message: string;
}

const analyticsMetrics = [
  { key: "totalLeads", label: "Total leads" },
  { key: "qualifiedLeads", label: "Qualified" },
  { key: "needsReview", label: "Needs review" },
  { key: "convertedLeads", label: "Converted" },
  { key: "lostLeads", label: "Lost" },
  { key: "conversionRate", label: "Conversion rate" },
  { key: "leadsLast7Days", label: "Last 7 days" },
  { key: "leadsLast30Days", label: "Last 30 days" },
] as const;

const displayMetric = (value: unknown): string => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toLocaleString();
  }

  return typeof value === "string" && value.length > 0 ? value : "—";
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const DistributionSummary = ({
  title,
  value,
}: {
  title: string;
  value: unknown;
}) => {
  const entries = isRecord(value) ? Object.entries(value) : [];
  const numericEntries = entries.filter(
    (entry): entry is [string, number] =>
      typeof entry[1] === "number" && Number.isFinite(entry[1]),
  );

  if (numericEntries.length === entries.length && entries.length > 0) {
    const maximum = Math.max(...numericEntries.map(([, count]) => count), 1);

    return (
      <section className="rounded-2xl border border-hotech-border bg-hotech-surface p-5">
        <h3 className="text-base font-semibold">{title}</h3>
        <ul className="mt-5 space-y-4">
          {numericEntries.map(([label, count]) => (
            <li key={label}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="truncate text-hotech-text-muted">{label}</span>
                <span className="font-semibold">{count.toLocaleString()}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-hotech-border/70">
                <div
                  className="h-full rounded-full bg-hotech-accent"
                  style={{
                    width: `${Math.max(0, Math.min(100, (count / maximum) * 100))}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const serializedValue =
    value === undefined ? null : JSON.stringify(value, null, 2);

  return (
    <section className="rounded-2xl border border-hotech-border bg-hotech-surface p-5">
      <h3 className="text-base font-semibold">{title}</h3>
      {serializedValue ? (
        <pre className="mt-4 max-h-64 overflow-auto rounded-xl bg-hotech-bg p-3 text-xs text-hotech-text-muted">
          {serializedValue}
        </pre>
      ) : (
        <p className="mt-4 text-sm text-hotech-text-subtle">
          No distribution data returned.
        </p>
      )}
    </section>
  );
};

const AdminHome = () => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    setAnalyticsError(null);

    try {
      const { data } = await apiClient.get<AnalyticsResponse>(
        "/api/crm/analytics",
      );

      if (data.success !== true || typeof data.message !== "string") {
        throw new Error("The analytics service returned an invalid response.");
      }

      setAnalytics(data);
    } catch (error: unknown) {
      setAnalytics(null);
      setAnalyticsError(
        getApiErrorMessage(
          error,
          "Unable to load analytics. Please try again.",
        ),
      );
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError(null);

    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch (error: unknown) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again.",
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-hotech-bg px-4 py-8 text-hotech-text sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-hotech-border pb-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-hotech-accent">
              Hotech admin
            </p>
            <h1 className="mt-1 text-2xl font-bold">Lead analytics</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-hotech-text-muted sm:inline">
              {admin?.email}
            </span>
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              disabled={loadingAnalytics}
              className="inline-flex items-center gap-2 rounded-xl border border-hotech-border bg-hotech-surface px-4 py-2.5 text-sm font-semibold transition hover:border-hotech-accent hover:text-hotech-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${loadingAnalytics ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-xl border border-hotech-border bg-hotech-surface px-4 py-2.5 text-sm font-semibold transition hover:border-hotech-accent hover:text-hotech-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              {loggingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </header>

        {logoutError && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-300"
          >
            {logoutError}
          </p>
        )}

        {analytics?.message && (
          <p className="mt-6 text-sm text-hotech-text-muted">
            {analytics.message}
          </p>
        )}

        {loadingAnalytics && (
          <section
            role="status"
            className="mt-8 rounded-2xl border border-hotech-border bg-hotech-surface p-6 text-sm text-hotech-text-muted"
          >
            Loading lead analytics…
          </section>
        )}

        {!loadingAnalytics && analyticsError && (
          <section
            role="alert"
            className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-600 dark:text-red-300"
          >
            {analyticsError}
          </section>
        )}

        {!loadingAnalytics && analytics && (
          <>
            <section
              aria-label="Lead metrics"
              className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
            >
              {analyticsMetrics.map((metric) => (
                <article
                  key={metric.key}
                  className="rounded-2xl border border-hotech-border bg-hotech-surface p-5"
                >
                  <p className="text-sm text-hotech-text-muted">
                    {metric.label}
                  </p>
                  <p className="mt-3 text-2xl font-bold">
                    {displayMetric(analytics[metric.key])}
                  </p>
                </article>
              ))}
            </section>

            {analytics.totalLeads === 0 && (
              <p className="mt-6 rounded-xl bg-hotech-surface p-4 text-sm text-hotech-text-muted">
                No leads are available in the analytics period.
              </p>
            )}

            <section className="mt-8 grid gap-4 lg:grid-cols-2">
              <DistributionSummary
                title="Leads by status"
                value={analytics.byStatus}
              />
              <DistributionSummary
                title="Leads by priority"
                value={analytics.byPriority}
              />
            </section>

            {typeof analytics.generatedAt === "string" && (
              <p className="mt-5 text-right text-xs text-hotech-text-subtle">
                Generated at {analytics.generatedAt}
              </p>
            )}

            {!analyticsMetrics.some(
              ({ key }) =>
                typeof analytics[key] === "number" ||
                typeof analytics[key] === "string",
            ) && (
              <p
                role="status"
                className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-hotech-text-muted"
              >
                No recognized metric fields were returned. Confirm the
                analytics workflow response shape.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default AdminHome;
