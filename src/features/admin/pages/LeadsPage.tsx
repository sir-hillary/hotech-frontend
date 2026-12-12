import axios from "axios";
import { useEffect, useState } from "react";
import { RefreshCw, UsersRound } from "lucide-react";
import { useLocation } from "react-router-dom";

import { getApiErrorMessage } from "../../../api/apiError";
import LeadFilters from "../components/leads/LeadFilters";
import LeadTable from "../components/leads/LeadTable";
import LeadsPagination from "../components/leads/LeadsPagination";
import { getLeads } from "../services/leadsService";
import type {
  LeadRetrievalResponse,
  LeadRetrievalFilters,
  LeadListContext,
} from "../types/leads";
import { isLeadListContext } from "../types/leads";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

const parseStatus = (
  value: string,
): LeadRetrievalFilters["status"] => {
  switch (value) {
    case "NEW":
    case "CONTACTED":
    case "CONVERTED":
    case "LOST":
      return value;
    default:
      return undefined;
  }
};

const parseQualificationStatus = (
  value: string,
): LeadRetrievalFilters["qualificationStatus"] => {
  switch (value) {
    case "QUALIFIED":
    case "NEEDS_REVIEW":
      return value;
    default:
      return undefined;
  }
};

const LeadsPage = () => {
  const location = useLocation();
  const routeState =
    typeof location.state === "object" && location.state !== null
      ? (location.state as Record<string, unknown>)
      : {};
  const restoredContext = isLeadListContext(routeState.restoreLeadsContext)
    ? routeState.restoreLeadsContext
    : undefined;
  const [result, setResult] = useState<LeadRetrievalResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [page, setPage] = useState(restoredContext?.page ?? 1);
  const [search, setSearch] = useState(restoredContext?.search ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(
    restoredContext?.search ?? "",
  );
  const [status, setStatus] = useState<LeadRetrievalFilters["status"]>(
    restoredContext?.status,
  );
  const [qualificationStatus, setQualificationStatus] =
    useState<LeadRetrievalFilters["qualificationStatus"]>(
      restoredContext?.qualificationStatus,
    );

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (search.trim() !== debouncedSearch) {
      return;
    }

    const controller = new AbortController();
    const filters: LeadRetrievalFilters = {
      page,
      limit: PAGE_SIZE,
      ...(status ? { status } : {}),
      ...(qualificationStatus ? { qualificationStatus } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    };

    setLoading(true);
    setError(null);

    void getLeads(filters, controller.signal)
      .then(setResult)
      .catch((requestError: unknown) => {
        if (axios.isCancel(requestError)) return;

        setError(
          getApiErrorMessage(
            requestError,
            requestError instanceof Error
              ? requestError.message
              : "Unable to load leads. Please try again.",
          ),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    page,
    search,
    status,
    qualificationStatus,
    debouncedSearch,
    refreshVersion,
  ]);

  const hasFilters = Boolean(
    search.trim() || status || qualificationStatus,
  );
  const leads = result?.data ?? [];
  const pagination = result?.pagination;
  const listContext: LeadListContext = {
    page,
    search,
    ...(status ? { status } : {}),
    ...(qualificationStatus ? { qualificationStatus } : {}),
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus(undefined);
    setQualificationStatus(undefined);
    setPage(1);
  };

  return (
    <div>
      <section className="mb-7 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-200">
            Your customer pipeline
          </p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Leads
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Review incoming opportunities and find the conversations that need
            attention.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="min-w-24">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Total records
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-slate-200">
              {pagination
                ? pagination.totalRecords.toLocaleString()
                : loading
                  ? "Loading"
                  : "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRefreshVersion((version) => version + 1)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-200/25 hover:bg-cyan-200/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">
              {loading ? "Refreshing…" : "Refresh"}
            </span>
          </button>
        </div>
      </section>

      <LeadFilters
        search={search}
        status={status ?? ""}
        qualificationStatus={qualificationStatus ?? ""}
        hasFilters={hasFilters}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onStatusChange={(value) => {
          setStatus(parseStatus(value));
          setPage(1);
        }}
        onQualificationStatusChange={(value) => {
          setQualificationStatus(parseQualificationStatus(value));
          setPage(1);
        }}
        onClear={clearFilters}
      />

      {error && (
        <section
          role="alert"
          className="mt-5 flex flex-col gap-4 rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h3 className="text-sm font-semibold text-rose-100">
              Leads are unavailable
            </h3>
            <p className="mt-1 text-sm text-rose-100/75">{error}</p>
          </div>
          {!loading && (
            <button
              type="button"
              onClick={() => setRefreshVersion((version) => version + 1)}
              className="shrink-0 rounded-lg border border-rose-200/20 px-3 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-200/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-200"
            >
              Retry
            </button>
          )}
        </section>
      )}

      <section className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#101b2b]/85">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-200/10 bg-cyan-200/[0.07] text-cyan-100">
              <UsersRound aria-hidden="true" className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Lead records
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {pagination
                  ? `${pagination.totalRecords.toLocaleString()} records`
                  : "Live CRM data"}
              </p>
            </div>
          </div>
          {loading && result && (
            <span className="text-xs text-cyan-100">Updating…</span>
          )}
        </div>

        {loading && !result ? (
          <div
            role="status"
            className="space-y-3 px-5 py-6"
            aria-label="Loading leads"
          >
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                aria-hidden="true"
                className="h-12 animate-pulse rounded-lg bg-white/[0.035]"
              />
            ))}
            <span className="sr-only">Loading leads…</span>
          </div>
        ) : leads.length > 0 ? (
          <>
            <LeadTable
              leads={leads}
              loading={loading}
              listContext={listContext}
            />
            {pagination && (
              <LeadsPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalRecords={pagination.totalRecords}
                loading={loading}
                onPageChange={setPage}
              />
            )}
          </>
        ) : !error ? (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.035] text-slate-400">
              <UsersRound aria-hidden="true" className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-200">
              {hasFilters ? "No matching leads" : "No leads yet"}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
              {hasFilters
                ? "No records match these search and filter criteria. Try adjusting or clearing the filters."
                : "There are no lead records to show right now."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-lg px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-200/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
};

export default LeadsPage;
