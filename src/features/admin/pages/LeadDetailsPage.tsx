import axios from "axios";
import {
  Activity,
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Mail,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { getApiErrorMessage } from "../../../api/apiError";
import LeadActivityTimeline from "../components/leads/LeadActivityTimeline";
import AdminRecordDrawer from "../components/leads/AdminRecordDrawer";
import { getLeadDetails } from "../services/leadDetailsService";
import type { LeadDetailsLead } from "../types/leadDetails";
import { isLeadListContext } from "../types/leads";

const formatValue = (value: unknown): string | null => {
  if (
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return null;
  }
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value) && value.length === 0) return null;
  if (
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length === 0
  ) {
    return null;
  }

  try {
    return JSON.stringify(value) || null;
  } catch {
    return null;
  }
};

const formatDate = (value: string): string | null => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const formatLabel = (key: string): string =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const badgeClassName = (value: string): string => {
  switch (value.toUpperCase()) {
    case "NEW":
      return "border-cyan-200/15 bg-cyan-200/[0.08] text-cyan-100";
    case "CONTACTED":
      return "border-blue-200/15 bg-blue-200/[0.08] text-blue-100";
    case "CONVERTED":
    case "QUALIFIED":
      return "border-emerald-200/15 bg-emerald-200/[0.08] text-emerald-100";
    case "LOST":
      return "border-rose-200/15 bg-rose-200/[0.08] text-rose-100";
    case "NEEDS_REVIEW":
    case "HIGH":
      return "border-amber-200/15 bg-amber-200/[0.08] text-amber-100";
    case "MEDIUM":
      return "border-sky-200/15 bg-sky-200/[0.08] text-sky-100";
    default:
      return "border-white/10 bg-white/[0.04] text-slate-300";
  }
};

const Field = ({
  label,
  value,
  kind,
}: {
  label: string;
  value: unknown;
  kind?: "email" | "phone" | "date" | "badge";
}) => {
  const text = formatValue(value);

  if (!text) return null;
  const displayText =
    kind === "date" && typeof value === "string"
      ? formatDate(value) ?? text
      : text;

  return (
    <div className="min-w-0 border-b border-white/[0.055] py-3 last:border-0">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </dt>
      <dd className="mt-1.5 break-words text-sm leading-6 text-slate-200">
        {kind === "email" ? (
          <a
            href={`mailto:${text}`}
            className="text-cyan-100 underline decoration-cyan-100/20 underline-offset-4 hover:decoration-cyan-100/60"
          >
            {text}
          </a>
        ) : kind === "phone" ? (
          <a
            href={`tel:${text}`}
            className="text-cyan-100 underline decoration-cyan-100/20 underline-offset-4 hover:decoration-cyan-100/60"
          >
            {text}
          </a>
        ) : kind === "badge" ? (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${badgeClassName(text)}`}
          >
            {text.replaceAll("_", " ")}
          </span>
        ) : (
          displayText
        )}
      </dd>
    </div>
  );
};

const FieldSection = ({
  title,
  icon: Icon,
  lead,
  fields,
}: {
  title: string;
  icon: typeof UserRound;
  lead: LeadDetailsLead;
  fields: Array<{
    key: keyof LeadDetailsLead;
    label?: string;
    kind?: "email" | "phone" | "date" | "badge";
  }>;
}) => {
  const populatedFields = fields.filter(
    ({ key }) => formatValue(lead[key]) !== null,
  );

  if (populatedFields.length === 0) return null;

  return (
    <section className="rounded-xl border border-white/10 bg-[#101b2b]/85 p-4 sm:p-5">
      <div className="flex items-center gap-3 border-b border-white/[0.07] pb-3.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-200/10 bg-cyan-200/[0.06] text-cyan-100">
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
      </div>
      <dl className="divide-y divide-white/[0.055]">
        {populatedFields.map(({ key, label, kind }) => (
          <Field
            key={key}
            label={label ?? formatLabel(key)}
            value={lead[key]}
            {...(kind ? { kind } : {})}
          />
        ))}
      </dl>
    </section>
  );
};

const LeadDetailsPage = () => {
  const { leadId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const routeState =
    typeof location.state === "object" && location.state !== null
      ? (location.state as Record<string, unknown>)
      : {};
  const isDrawer = isLocationLike(routeState.backgroundLocation);
  const listContext = isLeadListContext(routeState.leadsListContext)
    ? routeState.leadsListContext
    : undefined;
  const [lead, setLead] = useState<LeadDetailsLead | null>(null);
  const [activity, setActivity] = useState<
    Awaited<ReturnType<typeof getLeadDetails>>["data"]["activity"]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [drawerMinimized, setDrawerMinimized] = useState(false);

  const loadLead = useCallback(
    async (signal: AbortSignal) => {
      if (!leadId) {
        setError("A lead identifier was not provided.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const response = await getLeadDetails(leadId, signal);
        setLead(response.data.lead);
        setActivity(response.data.activity);
      } catch (requestError: unknown) {
        if (axios.isCancel(requestError)) return;

        if (
          axios.isAxiosError(requestError) &&
          requestError.response?.status === 404
        ) {
          setNotFound(true);
          setLead(null);
          setActivity([]);
        } else {
          setError(
            getApiErrorMessage(
              requestError,
              requestError instanceof Error
                ? requestError.message
                : "Unable to load this lead. Please try again.",
            ),
          );
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [leadId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadLead(controller.signal);
    return () => controller.abort();
  }, [loadLead, refreshVersion]);

  const backToLeads = () => {
    if (isDrawer) {
      navigate(-1);
      return;
    }

    navigate("/admin/leads", {
      state: listContext ? { restoreLeadsContext: listContext } : undefined,
    });
  };

  const statusBadges = [
    { label: "Lead status", value: lead?.lead_status },
    { label: "Qualification", value: lead?.qualification_status },
    { label: "Priority", value: lead?.priority },
  ].filter(
    (item): item is { label: string; value: string } =>
      typeof item.value === "string" && item.value.trim().length > 0,
  );

  const detailsContent = (
    <div>
      <button
        type="button"
        onClick={backToLeads}
        className="mb-6 inline-flex items-center gap-2 rounded-lg py-2 pr-2 text-sm font-medium text-slate-400 transition hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to leads
      </button>

      {loading && !lead ? (
        <div role="status" aria-label="Loading lead details">
          <div className="h-32 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.035]" />
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="h-72 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.035]" />
            <div className="h-72 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.035]" />
          </div>
          <span className="sr-only">Loading lead details…</span>
        </div>
      ) : notFound ? (
        <section
          role="status"
          className="rounded-xl border border-white/10 bg-[#101b2b]/85 px-5 py-14 text-center"
        >
          <UserRound
            aria-hidden="true"
            className="mx-auto h-8 w-8 text-slate-500"
          />
          <h2 className="mt-4 text-lg font-semibold text-slate-100">
            Lead not found
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            This lead may have been removed or is no longer available.
          </p>
          <button
            type="button"
            onClick={backToLeads}
            className="mt-5 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
          >
            Return to leads
          </button>
        </section>
      ) : error ? (
        <section
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-sm font-semibold text-rose-100">
              Lead details are unavailable
            </h2>
            <p className="mt-1 text-sm text-rose-100/75">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setRefreshVersion((version) => version + 1)}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-200/20 px-3 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-200/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-200 disabled:opacity-50"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Retry
          </button>
        </section>
      ) : lead ? (
        <>
          <section className="rounded-xl border border-white/10 bg-[linear-gradient(120deg,rgba(8,145,178,0.07),rgba(16,27,43,0.9)_42%,rgba(37,99,235,0.05))] p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-200/15 bg-cyan-200/[0.08] text-cyan-100">
                  <UserRound aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200">
                    Lead profile
                  </p>
                  <h2 className="mt-1 break-words text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {lead.name?.trim() || "Lead details"}
                  </h2>
                  {lead.email && (
                    <a
                      href={`mailto:${lead.email}`}
                      className="mt-1.5 inline-flex max-w-full items-center gap-2 break-all text-sm text-slate-300 transition hover:text-cyan-100"
                    >
                      <Mail
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      {lead.email}
                    </a>
                  )}
                  {statusBadges.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {statusBadges.map(({ label, value }) => (
                        <span
                          key={label}
                          title={label}
                          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${badgeClassName(value)}`}
                        >
                          <span className="mr-1.5 text-[9px] uppercase tracking-wide opacity-60">
                            {label}
                          </span>
                          {value.replaceAll("_", " ")}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {loading && (
                <span
                  role="status"
                  className="inline-flex items-center gap-2 self-start text-xs text-cyan-100"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className="h-3.5 w-3.5 animate-spin"
                  />
                  Refreshing
                </span>
              )}
            </div>
          </section>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="space-y-5">
              <FieldSection
                title="Contact"
                icon={UserRound}
                lead={lead}
                fields={[
                  { key: "email", kind: "email" },
                  { key: "phone", kind: "phone" },
                ]}
              />
              <FieldSection
                title="Lead request"
                icon={BriefcaseBusiness}
                lead={lead}
                fields={[
                  { key: "service" },
                  { key: "budget" },
                  { key: "message" },
                  { key: "next_action" },
                  { key: "qualification_errors" },
                ]}
              />
              <FieldSection
                title="Record dates"
                icon={CalendarDays}
                lead={lead}
                fields={[
                  { key: "created_at", kind: "date" },
                  { key: "processed_at", kind: "date" },
                  { key: "updated_at", kind: "date" },
                ]}
              />
            </div>

            <section className="min-w-0 rounded-xl border border-white/10 bg-[#101b2b]/85 p-4 sm:p-5">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/[0.07] pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-200/10 bg-cyan-200/[0.06] text-cyan-100">
                    <Activity aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      Activity timeline
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Latest activity first
                    </p>
                  </div>
                </div>
                {activity.length > 0 && (
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 text-[11px] tabular-nums text-slate-400">
                    {activity.length}
                  </span>
                )}
              </div>
              <LeadActivityTimeline activity={activity} />
            </section>
          </div>
        </>
      ) : null}
    </div>
  );

  if (!isDrawer) return detailsContent;

  return (
    <AdminRecordDrawer
      title={lead?.name?.trim() || "Lead details"}
      minimized={drawerMinimized}
      onClose={() => navigate(-1)}
      onMinimize={() => setDrawerMinimized(true)}
      onRestore={() => setDrawerMinimized(false)}
    >
      {detailsContent}
    </AdminRecordDrawer>
  );
};

const isLocationLike = (value: unknown): boolean =>
  typeof value === "object" &&
  value !== null &&
  "pathname" in value &&
  typeof value.pathname === "string";

export default LeadDetailsPage;
