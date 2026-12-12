import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Github,
  Globe2,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  GitHubPortfolioApiError,
  getAdminRepositories,
  getGitHubSyncRuns,
  getGitHubSyncRun,
  synchronizeGitHubRepositories,
  updateRepositoryEditorial,
  updateRepositoryPublication,
  updateRepositoryReview,
  type RepositoryEditorialUpdate,
} from "../../githubPortfolio/services/githubPortfolioApi";
import type {
  AdminRepository,
  GitHubSyncRun,
  PaginationMetadata,
  RepositoryFilter,
  RepositoryPublicationStatus,
  RepositoryReviewStatus,
} from "../../githubPortfolio/types";

const PAGE_SIZE = 20;
const HISTORY_PAGE_SIZE = 10;

const repositoryFilters: { value: RepositoryFilter; label: string }[] = [
  { value: "all", label: "All repositories" },
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "published", label: "Published" },
  { value: "unpublished", label: "Unpublished" },
  { value: "missing", label: "Missing from snapshot" },
];

const cardClass =
  "rounded-xl border border-white/10 bg-[#101b2b]/85 shadow-lg shadow-black/10";
const buttonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-200/25 hover:bg-cyan-200/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-50";
const primaryButtonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-3.5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-100 disabled:cursor-wait disabled:opacity-55";
const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#080f1c]/80 px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-200/50 focus:ring-2 focus:ring-cyan-200/10";

const formatTimestamp = (value: string | null): string => {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
};

const getEditorErrorMessage = (error: unknown, fallback: string): string => {
      if (error instanceof GitHubPortfolioApiError) {
        const details = Object.entries(error.fieldErrors).flatMap(
          ([field, messages]) => messages.map((message) => `${field}: ${message}`),
        );
        return details.length > 0
          ? `${error.message} ${details.join(" ")}`
          : error.message;
      }
      return error instanceof Error ? error.message : fallback;
};

const formatCount = (value: string | number): string => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString() : value.toString();
};

const getStatusStyles = (status: string): string => {
  switch (status) {
    case "approved":
    case "published":
    case "succeeded":
      return "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200";
    case "pending":
    case "running":
      return "border-amber-300/20 bg-amber-300/[0.07] text-amber-100";
    case "rejected":
    case "failed":
    case "withdrawn":
      return "border-rose-300/20 bg-rose-300/[0.07] text-rose-100";
    case "partial":
    case "missing_from_full_snapshot":
      return "border-orange-300/20 bg-orange-300/[0.07] text-orange-100";
    default:
      return "border-slate-300/15 bg-slate-300/[0.05] text-slate-300";
  }
};

const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize ${getStatusStyles(status)}`}
  >
    {status.replaceAll("_", " ")}
  </span>
);

const StatusSummary = ({
  counts,
  loading,
}: {
  counts: Record<string, number> | null;
  loading: boolean;
}) => {
  const cards = [
    { label: "Discovered", key: "all", icon: Github },
    { label: "Pending review", key: "pending", icon: AlertCircle },
    { label: "Approved", key: "approved", icon: ShieldCheck },
    { label: "Published", key: "published", icon: Globe2 },
    { label: "Unavailable", key: "missing", icon: AlertCircle },
  ];

  return (
    <section
      aria-label="Repository totals"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
    >
      {cards.map(({ label, key, icon: Icon }) => (
        <article key={key} className={`${cardClass} p-4 sm:p-5`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-400">{label}</p>
            <Icon aria-hidden="true" className="h-4 w-4 text-cyan-200" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-white">
            {loading ? "…" : (counts?.[key] ?? "—")}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {loading ? "Loading exact total" : "All matching repositories"}
          </p>
        </article>
      ))}
    </section>
  );
};

const Metric = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-[10px] uppercase tracking-wide text-slate-500">
      {label}
    </dt>
    <dd className="mt-1 break-words text-xs font-medium text-slate-300">
      {value}
    </dd>
  </div>
);

const RepositoryEditor = ({
  repository,
  busy,
  onClose,
  onSave,
  onReview,
  onPublication,
}: {
  repository: AdminRepository;
  busy: boolean;
  onClose: () => void;
  onSave: (update: RepositoryEditorialUpdate) => Promise<void>;
  onReview: (
    status: RepositoryReviewStatus,
    reviewNote?: string,
  ) => Promise<void>;
  onPublication: (status: RepositoryPublicationStatus) => Promise<void>;
}) => {
  const [editorialTitle, setEditorialTitle] = useState(
    repository.editorial_title ?? "",
  );
  const [editorialSummary, setEditorialSummary] = useState(
    repository.editorial_summary ?? "",
  );
  const [category, setCategory] = useState(repository.category ?? "");
  const [techStack, setTechStack] = useState(repository.tech_stack.join(", "));
  const [imageUrl, setImageUrl] = useState(repository.image_url ?? "");
  const [demoUrl, setDemoUrl] = useState(repository.demo_url ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    String(repository.display_order),
  );
  const [featured, setFeatured] = useState(repository.featured);
  const [reviewNote, setReviewNote] = useState(repository.review_note ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);

  const submitEditorial = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const parsedOrder = Number(displayOrder);
    if (
      !Number.isInteger(parsedOrder) ||
      parsedOrder < 0 ||
      parsedOrder > 2_147_483_647
    ) {
      setFormError("Display order must be a non-negative whole number.");
      return;
    }

    const values: RepositoryEditorialUpdate = {
      editorialTitle: editorialTitle.trim() || null,
      editorialSummary: editorialSummary.trim() || null,
      category: category.trim() || null,
      techStack: techStack
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      imageUrl: imageUrl.trim() || null,
      demoUrl: demoUrl.trim() || null,
      displayOrder: parsedOrder,
      featured,
    };

    try {
      await onSave(values);
    } catch (error) {
      setFormError(getEditorErrorMessage(error, "Unable to save changes."));
    }
  };

  const runReview = async (status: RepositoryReviewStatus) => {
    setFormError(null);
    try {
      await onReview(
        status,
        status === "rejected" && reviewNote.trim()
          ? reviewNote.trim()
          : undefined,
      );
      setConfirmReject(false);
    } catch (error) {
      setFormError(getEditorErrorMessage(error, "Unable to update review."));
    }
  };

  const runPublication = async (status: RepositoryPublicationStatus) => {
    setFormError(null);
    try {
      await onPublication(status);
    } catch (error) {
      setFormError(
        getEditorErrorMessage(error, "Unable to update publication."),
      );
    }
  };

  const publicRepository =
    !repository.private &&
    (repository.visibility === null || repository.visibility === "public");
  const canPublish =
    repository.review_status === "approved" &&
    publicRepository &&
    repository.availability_status === "available";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-[#030914]/75 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="github-repository-editor-title"
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-white/10 bg-[#0d1828] p-4 shadow-2xl sm:rounded-2xl sm:p-6"
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200">
              Repository management
            </p>
            <h2
              id="github-repository-editor-title"
              className="mt-1 truncate text-xl font-semibold text-white"
            >
              {repository.full_name}
            </h2>
            <a
              href={repository.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs text-cyan-100 underline decoration-cyan-100/30 underline-offset-2 hover:text-white"
            >
              Open on GitHub
              <ExternalLink aria-hidden="true" className="h-3 w-3" />
            </a>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close repository editor"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>

        {formError && (
          <p role="alert" className="mb-4 rounded-lg border border-rose-300/20 bg-rose-300/[0.06] px-3 py-2.5 text-sm text-rose-100">
            {formError}
          </p>
        )}

        <form onSubmit={(event) => void submitEditorial(event)} className="space-y-4">
          <fieldset disabled={busy} className="space-y-4">
            <legend className="mb-2 text-sm font-semibold text-slate-100">
              Hotech editorial content
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-300">
                Display title
                <input
                  className={`${inputClass} mt-1.5`}
                  value={editorialTitle}
                  maxLength={160}
                  onChange={(event) => setEditorialTitle(event.target.value)}
                  placeholder={repository.repository_name}
                />
              </label>
              <label className="text-xs font-medium text-slate-300">
                Category
                <input
                  className={`${inputClass} mt-1.5`}
                  value={category}
                  maxLength={100}
                  onChange={(event) => setCategory(event.target.value)}
                  placeholder="e.g. Business System"
                />
              </label>
            </div>
            <label className="block text-xs font-medium text-slate-300">
              Public description
              <textarea
                className={`${inputClass} mt-1.5 min-h-24 resize-y`}
                value={editorialSummary}
                maxLength={4000}
                onChange={(event) => setEditorialSummary(event.target.value)}
                placeholder="Curated project summary"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-300">
                Technologies (comma separated)
                <input
                  className={`${inputClass} mt-1.5`}
                  value={techStack}
                  onChange={(event) => setTechStack(event.target.value)}
                  placeholder="React, Node.js"
                />
              </label>
              <label className="text-xs font-medium text-slate-300">
                Display order
                <input
                  className={`${inputClass} mt-1.5`}
                  type="number"
                  min={0}
                  step={1}
                  value={displayOrder}
                  onChange={(event) => setDisplayOrder(event.target.value)}
                />
              </label>
              <label className="text-xs font-medium text-slate-300">
                Image URL (HTTPS)
                <input
                  className={`${inputClass} mt-1.5`}
                  type="url"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="https://…"
                />
              </label>
              <label className="text-xs font-medium text-slate-300">
                Live demo URL (HTTPS)
                <input
                  className={`${inputClass} mt-1.5`}
                  type="url"
                  value={demoUrl}
                  onChange={(event) => setDemoUrl(event.target.value)}
                  placeholder="https://…"
                />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-slate-900 text-cyan-300 focus:ring-cyan-200"
              />
              Feature this project
            </label>
            <div>
              <button type="submit" className={primaryButtonClass}>
                <Check aria-hidden="true" className="h-4 w-4" />
                Save editorial details
              </button>
            </div>
          </fieldset>
        </form>

        <section className="mt-6 border-t border-white/[0.08] pt-5">
          <h3 className="text-sm font-semibold text-slate-100">Review</h3>
          <p className="mt-1 text-xs text-slate-500">
            Review approval is separate from publication.
          </p>
          <label className="mt-3 block text-xs font-medium text-slate-300">
            Review note (optional)
            <textarea
              className={`${inputClass} mt-1.5 min-h-16 resize-y`}
              value={reviewNote}
              maxLength={2000}
              onChange={(event) => setReviewNote(event.target.value)}
              disabled={busy}
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void runReview("approved")}
              disabled={busy || repository.review_status === "approved"}
              className={primaryButtonClass}
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => setConfirmReject(true)}
              disabled={busy || repository.review_status === "rejected"}
              className={buttonClass}
            >
              Reject
            </button>
            {repository.review_status !== "pending" && (
              <button
                type="button"
                onClick={() => void runReview("pending")}
                disabled={busy}
                className={buttonClass}
              >
                Return to pending
              </button>
            )}
          </div>
          {confirmReject && repository.review_status !== "rejected" && (
            <div className="mt-3 rounded-lg border border-rose-300/20 bg-rose-300/[0.05] p-3">
              <p className="text-sm text-rose-100">
                Reject this repository? It will remain unpublished.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => void runReview("rejected")}
                  disabled={busy}
                  className={buttonClass}
                >
                  Confirm rejection
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReject(false)}
                  disabled={busy}
                  className={buttonClass}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="mt-6 border-t border-white/[0.08] pt-5">
          <h3 className="text-sm font-semibold text-slate-100">Publication</h3>
          {!canPublish && repository.publication_status !== "published" && (
            <p className="mt-1 text-xs text-amber-100/80">
              Publishing requires approval, a public repository, and availability.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void runPublication("published")}
              disabled={busy || !canPublish || repository.publication_status === "published"}
              className={primaryButtonClass}
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => void runPublication("unpublished")}
              disabled={busy || repository.publication_status === "unpublished"}
              className={buttonClass}
            >
              Unpublish
            </button>
            <button
              type="button"
              onClick={() => void runPublication("withdrawn")}
              disabled={busy || repository.publication_status === "withdrawn"}
              className={buttonClass}
            >
              Withdraw
            </button>
          </div>
        </section>

        <footer className="mt-6 flex justify-end border-t border-white/[0.08] pt-4">
          <button type="button" onClick={onClose} disabled={busy} className={buttonClass}>
            Close
          </button>
        </footer>
      </section>
    </div>
  );
};

const GitHubPortfolioPage = () => {
  const [repositories, setRepositories] = useState<AdminRepository[]>([]);
  const [pagination, setPagination] = useState<PaginationMetadata | null>(null);
  const [history, setHistory] = useState<GitHubSyncRun[]>([]);
  const [historyPagination, setHistoryPagination] =
    useState<PaginationMetadata | null>(null);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [countError, setCountError] = useState<string | null>(null);
  const [filter, setFilter] = useState<RepositoryFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [loadingRepositories, setLoadingRepositories] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingCounts, setLoadingCounts] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [busyRepositoryId, setBusyRepositoryId] = useState<string | null>(null);
  const [editingRepositoryId, setEditingRepositoryId] = useState<string | null>(
    null,
  );
  const [refreshVersion, setRefreshVersion] = useState(0);

  const loadRepositories = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingRepositories(true);
      setLoadError(null);
      try {
        const result = await getAdminRepositories(
          filter,
          page,
          PAGE_SIZE,
          signal,
        );
        if (signal?.aborted) return;
        setRepositories(result.repositories);
        setPagination(result.pagination);
      } catch (error) {
        if (!signal?.aborted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load repositories.",
          );
        }
      } finally {
        if (!signal?.aborted) setLoadingRepositories(false);
      }
    },
    [filter, page],
  );

  const loadHistory = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingHistory(true);
      setHistoryError(null);
      try {
        const result = await getGitHubSyncRuns(
          historyPage,
          HISTORY_PAGE_SIZE,
          signal,
        );
        if (signal?.aborted) return;
        setHistory(result.runs);
        setHistoryPagination(result.pagination);
      } catch (error) {
        if (!signal?.aborted) {
          setHistoryError(
            error instanceof Error
              ? error.message
              : "Unable to load synchronization history.",
          );
        }
      } finally {
        if (!signal?.aborted) setLoadingHistory(false);
      }
    },
    [historyPage],
  );

  const loadCounts = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingCounts(true);
      setCountError(null);
      try {
        const keys = ["all", "pending", "approved", "published", "missing"] as const;
        const results = await Promise.all(
          keys.map((key) => getAdminRepositories(key, 1, 1, signal)),
        );
        if (signal?.aborted) return;
        setCounts(
          Object.fromEntries(
            keys.map((key, index) => [
              key,
              results[index]?.pagination.total ?? 0,
            ]),
          ),
        );
      } catch (error) {
        if (!signal?.aborted) {
          setCountError(
            error instanceof Error
              ? error.message
              : "Repository totals are unavailable.",
          );
        }
      } finally {
        if (!signal?.aborted) setLoadingCounts(false);
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadRepositories(controller.signal);
    return () => controller.abort();
  }, [loadRepositories, refreshVersion]);

  useEffect(() => {
    const controller = new AbortController();
    void loadHistory(controller.signal);
    return () => controller.abort();
  }, [loadHistory, refreshVersion]);

  useEffect(() => {
    const controller = new AbortController();
    void loadCounts(controller.signal);
    return () => controller.abort();
  }, [loadCounts, refreshVersion]);

  const filteredRepositories = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    if (!normalized) return repositories;
    return repositories.filter((repository) =>
      [
        repository.full_name,
        repository.description ?? "",
        repository.language ?? "",
        repository.topics.join(" "),
        repository.html_url,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [repositories, search]);

  const editingRepository =
    repositories.find(({ id }) => id === editingRepositoryId) ?? null;
  const controlsBusy = syncing || busyRepositoryId !== null;

  const refreshAfterAction = () => setRefreshVersion((version) => version + 1);

  const handleSync = async () => {
    if (syncing || busyRepositoryId) return;
    setSyncing(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      const run = await synchronizeGitHubRepositories();
      if (run.status === "succeeded" && run.full_snapshot_completed) {
        setActionSuccess(
          `Full synchronization succeeded: ${formatCount(run.repositories_seen)} repositories seen, ${formatCount(run.repositories_inserted)} added, ${formatCount(run.repositories_updated)} updated, and ${formatCount(run.repositories_marked_missing)} marked unavailable.`,
        );
      } else {
        setActionError(
          run.status === "partial"
            ? `Synchronization was partial after ${run.pages_completed} page(s). Unseen repositories were not marked unavailable.`
            : `Synchronization ended with status "${run.status}". No full snapshot was completed.`,
        );
      }
      refreshAfterAction();
    } catch (error) {
      if (error instanceof GitHubPortfolioApiError) {
        let runMessage = "";
        if (error.runId && error.runStatus) {
          try {
            const run = await getGitHubSyncRun(error.runId);
            runMessage =
              run.status === "partial"
                ? ` Partial run ${run.id}: ${run.pages_completed} page(s) committed; unseen repositories were not marked unavailable.`
                : ` Run ${run.id} failed before any page completed.`;
          } catch {
            runMessage =
              error.runStatus === "partial"
                ? " The partial run did not reconcile missing repositories."
                : " The run did not complete successfully.";
          }
        }
        setActionError(`${error.message}${runMessage}`);
      } else {
        setActionError("Synchronization failed. Please retry.");
      }
      refreshAfterAction();
    } finally {
      setSyncing(false);
    }
  };

  const handleEditorialSave = async (
    id: string,
    update: RepositoryEditorialUpdate,
  ) => {
    setBusyRepositoryId(id);
    setActionError(null);
    setActionSuccess(null);
    try {
      await updateRepositoryEditorial(id, update);
      setActionSuccess("Editorial details saved.");
      setEditingRepositoryId(null);
      refreshAfterAction();
    } catch (error) {
      const safeError =
        error instanceof GitHubPortfolioApiError
          ? error
          : new GitHubPortfolioApiError("Unable to save editorial details.");
      setActionError(safeError.message);
      throw safeError;
    } finally {
      setBusyRepositoryId(null);
    }
  };

  const handleReview = async (
    id: string,
    status: RepositoryReviewStatus,
    reviewNote?: string,
  ) => {
    setBusyRepositoryId(id);
    setActionError(null);
    setActionSuccess(null);
    try {
      await updateRepositoryReview(id, status, reviewNote);
      setActionSuccess(
        status === "pending"
          ? "Repository returned to pending review."
          : `Repository ${status}.`,
      );
      refreshAfterAction();
    } catch (error) {
      const safeError =
        error instanceof GitHubPortfolioApiError
          ? error
          : new GitHubPortfolioApiError("Unable to update repository review.");
      setActionError(safeError.message);
      throw safeError;
    } finally {
      setBusyRepositoryId(null);
    }
  };

  const handlePublication = async (
    id: string,
    status: RepositoryPublicationStatus,
  ) => {
    setBusyRepositoryId(id);
    setActionError(null);
    setActionSuccess(null);
    try {
      await updateRepositoryPublication(id, status);
      setActionSuccess(
        status === "published"
          ? "Repository published."
          : status === "withdrawn"
            ? "Repository withdrawn from publication."
            : "Repository unpublished.",
      );
      refreshAfterAction();
    } catch (error) {
      const safeError =
        error instanceof GitHubPortfolioApiError
          ? error
          : new GitHubPortfolioApiError("Unable to update publication.");
      setActionError(safeError.message);
      throw safeError;
    } finally {
      setBusyRepositoryId(null);
    }
  };

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-200">
            Discover, review and curate
          </p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            GitHub portfolio
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Repository synchronization is separate from editorial review and
            publication. New discoveries stay unpublished until approved.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshAfterAction}
            disabled={controlsBusy || loadingRepositories}
            className={buttonClass}
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loadingRepositories ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleSync()}
            disabled={controlsBusy}
            className={primaryButtonClass}
          >
            <Github
              aria-hidden="true"
              className={`h-4 w-4 ${syncing ? "animate-pulse" : ""}`}
            />
            {syncing ? "Synchronizing…" : "Sync GitHub"}
          </button>
        </div>
      </section>

      {syncing && (
        <p role="status" className={`${cardClass} border-cyan-200/15 px-4 py-3 text-sm text-cyan-100`}>
          Full repository snapshot in progress. This may take a few minutes;
          do not start another synchronization.
        </p>
      )}
      {countError && (
        <p role="alert" className="rounded-xl border border-amber-300/20 bg-amber-300/[0.05] px-4 py-3 text-sm text-amber-100">
          Summary totals are unavailable: {countError}
        </p>
      )}
      <StatusSummary counts={counts} loading={loadingCounts} />

      {historyPage === 1 && history[0] && (
        <section className={`${cardClass} flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5`}>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Latest synchronization
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {formatTimestamp(history[0].started_at)} · {history[0].source} ·{" "}
              {history[0].full_snapshot_completed
                ? "Full snapshot completed"
                : "Full snapshot not completed"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={history[0].status} />
            {history[0].failure_category && (
              <span className="text-xs text-rose-100">
                {history[0].failure_category.replaceAll("_", " ")}
              </span>
            )}
          </div>
        </section>
      )}

      {actionError && (
        <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-100">
          {actionError}
        </p>
      )}
      {actionSuccess && (
        <p role="status" className="rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-4 py-3 text-sm text-emerald-100">
          {actionSuccess}
        </p>
      )}

      <section className={`${cardClass} overflow-hidden`}>
        <header className="flex flex-col gap-4 border-b border-white/[0.08] px-4 py-4 sm:px-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Discovered repositories
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {pagination
                ? `${formatCount(pagination.total)} matching repositories`
                : "Repository list"}
              {" · "}Search applies to this page only.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)]">
            <label className="relative">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              />
              <input
                type="search"
                className={`${inputClass} pl-9`}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search this page"
                aria-label="Search repositories on this page"
                disabled={controlsBusy}
              />
            </label>
            <label>
              <span className="sr-only">Repository status filter</span>
              <select
                className={inputClass}
                value={filter}
                disabled={controlsBusy}
                onChange={(event) => {
                  setFilter(event.target.value as RepositoryFilter);
                  setPage(1);
                }}
              >
                {repositoryFilters.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        {loadError && (
          <div role="alert" className="flex flex-col gap-3 px-5 py-8 text-center">
            <p className="text-sm text-rose-100">{loadError}</p>
            <button type="button" onClick={refreshAfterAction} className={`${buttonClass} mx-auto`}>
              Try again
            </button>
          </div>
        )}

        {loadingRepositories && repositories.length === 0 ? (
          <div role="status" className="space-y-3 px-5 py-6" aria-label="Loading repositories">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} aria-hidden="true" className="h-24 animate-pulse rounded-lg bg-white/[0.035]" />
            ))}
            <span className="sr-only">Loading repositories…</span>
          </div>
        ) : !loadError && filteredRepositories.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Github aria-hidden="true" className="mx-auto h-8 w-8 text-slate-500" />
            <h4 className="mt-3 text-sm font-semibold text-slate-200">
              {search ? "No repositories on this page match" : "No repositories found"}
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try another search or move to a different page."
                : "Run a manual synchronization to discover repositories."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.07]">
            {filteredRepositories.map((repository) => {
              return (
                <li key={repository.id} className="px-4 py-5 sm:px-5">
                  <article className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="break-all text-sm font-semibold text-white">
                          {repository.full_name}
                        </h4>
                        <StatusBadge status={repository.review_status} />
                        <StatusBadge status={repository.publication_status} />
                        {repository.availability_status !== "available" && (
                          <StatusBadge status={repository.availability_status} />
                        )}
                        {repository.private && (
                          <span className="rounded-full border border-amber-300/20 px-2.5 py-1 text-[11px] text-amber-100">
                            Private
                          </span>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                        {repository.description || "No GitHub description provided."}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                        {repository.language && <span>{repository.language}</span>}
                        {repository.topics.slice(0, 5).map((topic) => (
                          <span key={topic} className="rounded-md border border-white/10 bg-white/[0.035] px-2 py-1 text-slate-300">
                            {topic}
                          </span>
                        ))}
                        <span className="inline-flex items-center gap-1">
                          <Star aria-hidden="true" className="h-3.5 w-3.5 text-amber-200" />
                          {formatCount(repository.stargazers_count)}
                        </span>
                        <span>{formatCount(repository.forks_count)} forks</span>
                        <span>Discovered {formatTimestamp(repository.first_discovered_at)}</span>
                        <span>Synced {formatTimestamp(repository.last_synced_at)}</span>
                      </div>
                      {repository.review_note && (
                        <p className="mt-2 text-xs text-amber-100/80">
                          Review note: {repository.review_note}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <a
                        href={repository.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonClass}
                      >
                        <ExternalLink aria-hidden="true" className="h-4 w-4" />
                        GitHub
                      </a>
                      <button
                        type="button"
                        onClick={() => setEditingRepositoryId(repository.id)}
                        disabled={controlsBusy}
                        className={buttonClass}
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                        Manage
                      </button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}

        {pagination && pagination.totalPages > 1 && (
          <footer className="flex flex-col gap-3 border-t border-white/[0.08] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-slate-400">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={controlsBusy || page <= 1}
                className={buttonClass}
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={controlsBusy || page >= pagination.totalPages}
                className={buttonClass}
              >
                Next
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </footer>
        )}
      </section>

      <section className={`${cardClass} overflow-hidden`}>
        <header className="flex flex-col gap-2 border-b border-white/[0.08] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Synchronization history
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Run outcomes and provider failures are shown using sanitized categories.
            </p>
          </div>
          {historyPagination && (
            <span className="text-xs text-slate-400">
              {formatCount(historyPagination.total)} total runs
            </span>
          )}
        </header>
        {historyError ? (
          <div className="flex flex-col gap-3 px-5 py-8 text-center">
            <p role="alert" className="text-sm text-rose-100">{historyError}</p>
            <button type="button" onClick={refreshAfterAction} className={`${buttonClass} mx-auto`}>
              Retry history
            </button>
          </div>
        ) : loadingHistory && history.length === 0 ? (
          <p role="status" className="px-5 py-8 text-center text-sm text-slate-400">
            Loading synchronization history…
          </p>
        ) : history.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-400">
            No synchronization runs have been recorded.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-white/[0.07]">
              {history.map((run) => (
                <li key={run.id} className="px-4 py-4 sm:px-5">
                  <article className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="max-w-full break-all text-xs text-cyan-100">
                          {run.id}
                        </code>
                        <StatusBadge status={run.status} />
                        {run.failure_category && (
                          <span className="rounded-md border border-rose-300/15 px-2 py-1 text-[10px] text-rose-100">
                            {run.failure_category.replaceAll("_", " ")}
                          </span>
                        )}
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
                        <Metric label="Source" value={run.source} />
                        <Metric label="Started" value={formatTimestamp(run.started_at)} />
                        <Metric label="Completed" value={formatTimestamp(run.completed_at)} />
                        <Metric label="Pages" value={formatCount(run.pages_completed)} />
                        <Metric
                          label="Snapshot"
                          value={
                            run.full_snapshot_completed
                              ? "Completed"
                              : "Incomplete"
                          }
                        />
                        <Metric label="Seen" value={formatCount(run.repositories_seen)} />
                        <Metric label="Inserted" value={formatCount(run.repositories_inserted)} />
                        <Metric label="Updated" value={formatCount(run.repositories_updated)} />
                        <Metric label="Marked missing" value={formatCount(run.repositories_marked_missing)} />
                      </dl>
                    </div>
                    {run.status === "running" && (
                      <span role="status" className="inline-flex items-center gap-2 text-xs text-amber-100">
                        <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                        In progress
                      </span>
                    )}
                  </article>
                </li>
              ))}
            </ul>
            {historyPagination && historyPagination.totalPages > 1 && (
              <footer className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3 sm:px-5">
                <p className="text-xs text-slate-400">
                  Page {historyPagination.page} of {historyPagination.totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setHistoryPage((current) => Math.max(1, current - 1))}
                    disabled={controlsBusy || historyPage <= 1}
                    className={buttonClass}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHistoryPage((current) =>
                        Math.min(historyPagination.totalPages, current + 1),
                      )
                    }
                    disabled={controlsBusy || historyPage >= historyPagination.totalPages}
                    className={buttonClass}
                  >
                    Next
                  </button>
                </div>
              </footer>
            )}
          </>
        )}
      </section>

      {editingRepository && (
        <RepositoryEditor
          key={editingRepository.id}
          repository={editingRepository}
          busy={busyRepositoryId === editingRepository.id}
          onClose={() => setEditingRepositoryId(null)}
          onSave={(update) =>
            handleEditorialSave(editingRepository.id, update)
          }
          onReview={(status, reviewNote) =>
            handleReview(editingRepository.id, status, reviewNote)
          }
          onPublication={(status) =>
            handlePublication(editingRepository.id, status)
          }
        />
      )}
    </div>
  );
};

export default GitHubPortfolioPage;
