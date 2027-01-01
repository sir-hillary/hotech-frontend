import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  Bot,
  PanelsTopLeft,
  Github,
  LayoutDashboard,
  Search,
  Settings2,
  UsersRound,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { getApiErrorMessage } from "../../../../api/apiError";
import { getLeads } from "../../services/leadsService";
import type { LeadRecord } from "../../types/leads";

const navigationItems = [
  { label: "Overview", to: "/admin", icon: LayoutDashboard, enabled: true },
  { label: "Leads", to: "/admin/leads", icon: UsersRound, enabled: true },
  {
    label: "GitHub",
    to: "/admin/github",
    icon: Github,
    enabled: true,
  },
  { label: "Projects", icon: PanelsTopLeft, to: "/admin/projects", enabled: true },
  { label: "AI Insights", icon: Bot, enabled: false },
  {
    label: "Settings",
    to: "/admin/settings",
    icon: Settings2,
    enabled: true,
  },
] as const;

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 250;

interface LauncherLead {
  id: string;
  label: string;
  detail: string;
}

const getLauncherLeads = (leads: LeadRecord[]): LauncherLead[] =>
  leads.flatMap((lead) => {
    if (typeof lead.id !== "string" || !lead.id) return [];

    return [{
      id: lead.id,
      label:
        typeof lead.name === "string" && lead.name.trim()
          ? lead.name
          : lead.id,
      detail:
        typeof lead.email === "string"
          ? lead.email
          : typeof lead.lead_status === "string"
            ? lead.lead_status
            : "",
    }];
  });

const AdminLauncher = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [leads, setLeads] = useState<LauncherLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [retryVersion, setRetryVersion] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const matchingNavigation = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return navigationItems.filter((item) =>
      item.label.toLowerCase().includes(normalizedQuery),
    );
  }, [query]);

  const selectableItems = useMemo(
    () => [
      ...matchingNavigation
        .filter((item) => item.enabled)
        .map((item) => ({ kind: "navigation" as const, item })),
      ...leads.map((lead) => ({ kind: "lead" as const, item: lead })),
    ],
    [leads, matchingNavigation],
  );

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedQuery(query.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!open || debouncedQuery.length < MIN_SEARCH_LENGTH) {
      setLeads([]);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setLeads([]);

    void getLeads(
      { page: 1, limit: 8, search: debouncedQuery },
      controller.signal,
    )
      .then((response) => setLeads(getLauncherLeads(response.data)))
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setLeads([]);
        setError(
          getApiErrorMessage(
            requestError,
            "Lead search is temporarily unavailable.",
          ),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedQuery, open, retryVersion]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, leads]);

  if (!open) return null;

  const activate = (index: number) => {
    const selected = selectableItems[index];
    if (!selected) return;

    if (selected.kind === "navigation") {
      navigate(selected.item.to);
    } else {
      const state: Record<string, unknown> = {};
      if (location.pathname === "/admin/leads") {
        state.backgroundLocation = location;
      }
      navigate(`/admin/leads/${encodeURIComponent(selected.item.id)}`, {
        state,
      });
    }

    onClose();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (selectableItems.length === 0) return;
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) =>
        (index + direction + selectableItems.length) %
        selectableItems.length,
      );
      inputRef.current?.focus();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      activate(activeIndex);
      return;
    }

    if (event.key === "Tab" && panelRef.current) {
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [tabindex="0"]',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  let selectableIndex = 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[#030914]/65 px-3 pt-[12vh] backdrop-blur-sm sm:px-6 sm:pt-[16vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-launcher-title"
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-xl border border-white/10 bg-[#111d2d]/95 shadow-[0_24px_80px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md"
      >
        <h2 id="admin-launcher-title" className="sr-only">
          Admin quick launcher
        </h2>
        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-cyan-200" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pages or leads…"
            aria-label="Search admin pages and leads"
            className="h-14 min-w-0 flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
          />
          <kbd className="hidden rounded-md border border-white/10 px-1.5 py-1 text-[10px] text-slate-500 sm:inline">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick launcher"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[min(60vh,32rem)] overflow-y-auto p-3">
          {matchingNavigation.length > 0 && (
            <section aria-label="Admin navigation">
              <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Workspace
              </p>
              <ul
                id="launcher-navigation-options"
                role="listbox"
                aria-label="Admin navigation"
                className="space-y-1"
              >
                {matchingNavigation.map(({ label, icon: Icon, enabled }) => {
                  if (!enabled) {
                    return (
                      <li key={label}>
                        <div
                          role="option"
                          aria-disabled="true"
                          aria-selected="false"
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-500"
                        >
                          <Icon aria-hidden="true" className="h-4 w-4" />
                          <span>{label}</span>
                          <span className="ml-auto text-[11px]">
                            Not available
                          </span>
                        </div>
                      </li>
                    );
                  }
                  const index = selectableIndex++;
                  return (
                    <li key={label}>
                      <button
                        id={`launcher-result-${index}`}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === index}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => activate(index)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 ${
                          activeIndex === index
                            ? "bg-cyan-200/[0.09] text-cyan-50"
                            : "text-slate-200 hover:bg-white/[0.045]"
                        }`}
                      >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                        <span>{label}</span>
                        <span className="ml-auto text-[11px] text-slate-500">
                          Open page
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {debouncedQuery.length >= MIN_SEARCH_LENGTH && (
            <section
              aria-label="Lead search results"
              className="mt-4 border-t border-white/[0.07] pt-3"
            >
              <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Leads
              </p>
              {loading ? (
                <p role="status" className="px-3 py-4 text-sm text-slate-400">
                  Searching leads…
                </p>
              ) : error ? (
                <div role="alert" className="px-3 py-3">
                  <p className="text-sm text-rose-200">{error}</p>
                  <button
                    type="button"
                    onClick={() => setRetryVersion((version) => version + 1)}
                    className="mt-2 text-xs font-medium text-cyan-100 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              ) : leads.length > 0 ? (
                <ul
                  id="launcher-lead-options"
                  role="listbox"
                  aria-label="Leads matching search"
                  className="space-y-1"
                >
                  {leads.map((lead) => {
                    const index = selectableIndex++;
                    return (
                      <li key={lead.id}>
                        <button
                          id={`launcher-result-${index}`}
                          type="button"
                          role="option"
                          aria-selected={activeIndex === index}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => activate(index)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 ${
                            activeIndex === index
                              ? "bg-cyan-200/[0.09]"
                              : "hover:bg-white/[0.045]"
                          }`}
                        >
                          <UsersRound
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-cyan-200"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-slate-100">
                              {lead.label}
                            </span>
                            {lead.detail && (
                              <span className="mt-0.5 block truncate text-xs text-slate-500">
                                {lead.detail}
                              </span>
                            )}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            View lead
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-3 py-3 text-sm text-slate-500">
                  No matching leads.
                </p>
              )}
            </section>
          )}
          {query.trim().length > 0 &&
            matchingNavigation.length === 0 &&
            debouncedQuery.length < MIN_SEARCH_LENGTH && (
              <p className="px-3 py-6 text-center text-sm text-slate-500">
                Keep typing to search leads.
              </p>
            )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 text-[10px] text-slate-500">
          <span>Navigate workspace</span>
          <span className="flex items-center gap-2">
            <kbd className="rounded border border-white/10 px-1 py-0.5">↑</kbd>
            <kbd className="rounded border border-white/10 px-1 py-0.5">↓</kbd>
            <span>move</span>
            <kbd className="rounded border border-white/10 px-1 py-0.5">↵</kbd>
            <span>open</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default AdminLauncher;
