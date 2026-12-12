import axios from "axios";

import { apiClient } from "../../../api/client";
import type {
  AdminRepository,
  GitHubSyncRun,
  PaginationMetadata,
  PortfolioApiErrorResponse,
  PublicPortfolioProject,
  RepositoryFilter,
  RepositoryPage,
  RepositoryPublicationStatus,
  RepositoryReviewStatus,
  SyncFailureCategory,
  SyncRunPage,
  SyncRunStatus,
} from "../types";

export interface RepositoryEditorialUpdate {
  editorialTitle?: string | null;
  editorialSummary?: string | null;
  category?: string | null;
  techStack?: string[];
  imageUrl?: string | null;
  demoUrl?: string | null;
  featured?: boolean;
  displayOrder?: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNullableString = (value: unknown): value is string | null =>
  value === null || typeof value === "string";

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isTimestamp = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

const isNullableTimestamp = (value: unknown): value is string | null =>
  value === null || isTimestamp(value);

const isPagination = (value: unknown): value is PaginationMetadata =>
  isRecord(value) &&
  Number.isInteger(value.page) &&
  Number.isInteger(value.limit) &&
  Number.isInteger(value.total) &&
  Number.isInteger(value.totalPages);

const isPublicProject = (value: unknown): value is PublicPortfolioProject =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.title === "string" &&
  typeof value.description === "string" &&
  isNullableString(value.category) &&
  isStringArray(value.techStack) &&
  isNullableString(value.imageUrl) &&
  isNullableString(value.demoUrl) &&
  typeof value.repositoryUrl === "string" &&
  typeof value.featured === "boolean" &&
  Number.isInteger(value.displayOrder) &&
  isNullableString(value.language) &&
  isStringArray(value.topics);

const reviewStatuses = ["pending", "approved", "rejected"] as const;
const publicationStatuses = [
  "unpublished",
  "published",
  "withdrawn",
] as const;
const availabilityStatuses = [
  "available",
  "missing_from_full_snapshot",
] as const;
const syncStatuses = ["running", "succeeded", "partial", "failed"] as const;
const failureCategories: SyncFailureCategory[] = [
  "rate_limited",
  "authentication",
  "permission_denied",
  "network",
  "invalid_response",
  "api_error",
  "database",
  "interrupted",
  "unknown",
];

const isOneOf = <Value extends string>(
  value: unknown,
  values: readonly Value[],
): value is Value => typeof value === "string" && values.includes(value as Value);

const isAdminRepository = (value: unknown): value is AdminRepository =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.github_repository_id === "string" &&
  isNullableString(value.github_node_id) &&
  typeof value.owner_github_id === "string" &&
  typeof value.owner_login === "string" &&
  typeof value.repository_name === "string" &&
  typeof value.full_name === "string" &&
  typeof value.private === "boolean" &&
  (value.visibility === null ||
    isOneOf(value.visibility, ["public", "private", "internal"] as const)) &&
  typeof value.html_url === "string" &&
  isNullableString(value.description) &&
  isNullableString(value.homepage_url) &&
  isNullableString(value.language) &&
  isStringArray(value.topics) &&
  typeof value.is_fork === "boolean" &&
  typeof value.is_archived === "boolean" &&
  typeof value.is_disabled === "boolean" &&
  isNullableString(value.default_branch) &&
  isNullableString(value.license_spdx_id) &&
  typeof value.stargazers_count === "string" &&
  typeof value.forks_count === "string" &&
  typeof value.open_issues_count === "string" &&
  typeof value.size_kb === "string" &&
  isNullableTimestamp(value.github_created_at) &&
  isNullableTimestamp(value.github_updated_at) &&
  isNullableTimestamp(value.github_pushed_at) &&
  isNullableString(value.legacy_project_key) &&
  isNullableString(value.editorial_title) &&
  isNullableString(value.editorial_summary) &&
  isNullableString(value.category) &&
  isStringArray(value.tech_stack) &&
  isNullableString(value.image_url) &&
  isNullableString(value.demo_url) &&
  typeof value.featured === "boolean" &&
  Number.isInteger(value.display_order) &&
  isOneOf(value.review_status, reviewStatuses) &&
  isNullableString(value.review_note) &&
  isNullableTimestamp(value.reviewed_at) &&
  isOneOf(value.publication_status, publicationStatuses) &&
  isNullableTimestamp(value.published_at) &&
  isTimestamp(value.editorial_updated_at) &&
  isOneOf(value.availability_status, availabilityStatuses) &&
  isNullableTimestamp(value.missing_since) &&
  isTimestamp(value.first_discovered_at) &&
  isTimestamp(value.last_seen_at) &&
  isTimestamp(value.last_synced_at) &&
  typeof value.last_seen_sync_run_id === "string";

const isSyncRun = (value: unknown): value is GitHubSyncRun =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.sync_state_id === "string" &&
  typeof value.owner_github_id === "string" &&
  isOneOf(value.source, ["manual", "n8n", "scheduled"] as const) &&
  value.mode === "full_snapshot" &&
  isOneOf(value.status, syncStatuses) &&
  isTimestamp(value.started_at) &&
  isNullableTimestamp(value.completed_at) &&
  Number.isInteger(value.pages_completed) &&
  Number.isInteger(value.repositories_seen) &&
  Number.isInteger(value.repositories_inserted) &&
  Number.isInteger(value.repositories_updated) &&
  Number.isInteger(value.repositories_marked_missing) &&
  typeof value.full_snapshot_completed === "boolean" &&
  (value.failure_category === null ||
    isOneOf(value.failure_category, failureCategories));

const isSuccessEnvelope = (value: unknown): value is { success: true; data: unknown } =>
  isRecord(value) && value.success === true && "data" in value;

const isRecordPage = <Item>(
  value: unknown,
  key: "projects" | "repositories" | "runs",
  isItem: (item: unknown) => item is Item,
): value is { [Property in typeof key]: Item[] } & {
  pagination: PaginationMetadata;
} =>
  isRecord(value) &&
  Array.isArray(value[key]) &&
  value[key].every(isItem) &&
  isPagination(value.pagination);

export class GitHubPortfolioApiError extends Error {
  constructor(
    message: string,
    readonly statusCode?: number,
    readonly fieldErrors: Record<string, string[]> = {},
    readonly runId?: string,
    readonly runStatus?: Exclude<SyncRunStatus, "running">,
  ) {
    super(message);
    this.name = "GitHubPortfolioApiError";
  }
}

const fieldErrorsFrom = (value: unknown): Record<string, string[]> => {
  if (!Array.isArray(value)) return {};
  return Object.fromEntries(
    value.flatMap((item) =>
      isRecord(item) &&
      typeof item.field === "string" &&
      typeof item.message === "string"
        ? [[item.field, [item.message]]]
        : [],
    ),
  );
};

const safeApiError = (error: unknown, fallback: string): GitHubPortfolioApiError => {
  if (error instanceof GitHubPortfolioApiError) return error;

  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status;
    const body: unknown = error.response?.data;
    const response = isRecord(body) ? (body as Partial<PortfolioApiErrorResponse>) : null;
    const message =
      typeof response?.message === "string" ? response.message : undefined;
    const runData = isRecord(response?.data) ? response.data : null;

    if (statusCode === 401) {
      return new GitHubPortfolioApiError(
        "Your admin session has expired. Sign in again to continue.",
        statusCode,
      );
    }
    if (statusCode === 403) {
      return new GitHubPortfolioApiError(
        "This action is not permitted. Check the trusted origin and admin permissions.",
        statusCode,
      );
    }
    if (statusCode === 409) {
      return new GitHubPortfolioApiError(
        message || "A GitHub synchronization is already running.",
        statusCode,
      );
    }
    if (statusCode === 400 || statusCode === 422) {
      return new GitHubPortfolioApiError(
        message || "Please correct the submitted fields.",
        statusCode,
        fieldErrorsFrom(response?.errors),
      );
    }
    if (statusCode === 429) {
      return new GitHubPortfolioApiError(
        "Too many requests. Wait briefly and try again.",
        statusCode,
      );
    }
    if (statusCode && statusCode >= 500) {
      return new GitHubPortfolioApiError(
        "The GitHub portfolio service is temporarily unavailable.",
        statusCode,
        {},
        typeof runData?.runId === "string" ? runData.runId : undefined,
        isOneOf(runData?.status, ["partial", "failed", "succeeded"] as const)
          ? runData.status
          : undefined,
      );
    }
    if (error.request && !error.response) {
      return new GitHubPortfolioApiError(
        "Could not reach the portfolio service. Check your connection and retry.",
      );
    }
  }

  return new GitHubPortfolioApiError(fallback);
};

const withSafeApiErrors = async <Result>(
  fallback: string,
  request: () => Promise<Result>,
): Promise<Result> => {
  try {
    return await request();
  } catch (error) {
    throw safeApiError(error, fallback);
  }
};

const parsePage = <Item>(
  value: unknown,
  key: "projects" | "repositories" | "runs",
  isItem: (item: unknown) => item is Item,
  fallback: string,
): { items: Item[]; pagination: PaginationMetadata } => {
  if (
    !isSuccessEnvelope(value) ||
    !isRecordPage(value.data, key, isItem)
  ) {
    throw new GitHubPortfolioApiError(fallback);
  }
  return { items: value.data[key], pagination: value.data.pagination };
};

export const getPublicPortfolioProjects = async (
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<{ projects: PublicPortfolioProject[]; pagination: PaginationMetadata }> =>
  withSafeApiErrors("The portfolio response was invalid.", async () => {
    const { data } = await apiClient.get<unknown>("/api/portfolio/projects", {
      params: { page, limit },
      ...(signal ? { signal } : {}),
    });
    const parsed = parsePage(
      data,
      "projects",
      isPublicProject,
      "The portfolio service returned an invalid response.",
    );
    return { projects: parsed.items, pagination: parsed.pagination };
  });

export const getAdminRepositories = async (
  filter: RepositoryFilter = "all",
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<RepositoryPage> =>
  withSafeApiErrors("Unable to load GitHub repositories.", async () => {
    const { data } = await apiClient.get<unknown>(
      "/api/admin/github/repositories",
      {
        params: { filter, page, limit },
        ...(signal ? { signal } : {}),
      },
    );
    const parsed = parsePage(
      data,
      "repositories",
      isAdminRepository,
      "The repository service returned an invalid response.",
    );
    return { repositories: parsed.items, pagination: parsed.pagination };
  });

export const getGitHubSyncRuns = async (
  page = 1,
  limit = 10,
  signal?: AbortSignal,
): Promise<SyncRunPage> =>
  withSafeApiErrors("Unable to load synchronization history.", async () => {
    const { data } = await apiClient.get<unknown>(
      "/api/admin/github/sync-runs",
      {
        params: { page, limit },
        ...(signal ? { signal } : {}),
      },
    );
    const parsed = parsePage(
      data,
      "runs",
      isSyncRun,
      "The synchronization history response was invalid.",
    );
    return { runs: parsed.items, pagination: parsed.pagination };
  });

const parseRepositoryMutation = (value: unknown): AdminRepository => {
  if (!isSuccessEnvelope(value) || !isAdminRepository(value.data)) {
    throw new GitHubPortfolioApiError(
      "The server returned an invalid repository response.",
    );
  }
  return value.data;
};

export const updateRepositoryEditorial = async (
  id: string,
  update: RepositoryEditorialUpdate,
): Promise<AdminRepository> =>
  withSafeApiErrors("Unable to save repository editorial details.", async () => {
    const { data } = await apiClient.patch<unknown>(
      `/api/admin/github/repositories/${encodeURIComponent(id)}`,
      update,
    );
    return parseRepositoryMutation(data);
  });

export const updateRepositoryReview = async (
  id: string,
  status: RepositoryReviewStatus,
  reviewNote?: string,
): Promise<AdminRepository> =>
  withSafeApiErrors("Unable to update the repository review.", async () => {
    const { data } = await apiClient.patch<unknown>(
      `/api/admin/github/repositories/${encodeURIComponent(id)}/review`,
      { status, ...(reviewNote !== undefined ? { reviewNote } : {}) },
    );
    return parseRepositoryMutation(data);
  });

export const updateRepositoryPublication = async (
  id: string,
  status: RepositoryPublicationStatus,
): Promise<AdminRepository> =>
  withSafeApiErrors("Unable to update the repository publication.", async () => {
    const { data } = await apiClient.patch<unknown>(
      `/api/admin/github/repositories/${encodeURIComponent(id)}/publication`,
      { status },
    );
    return parseRepositoryMutation(data);
  });

export const synchronizeGitHubRepositories = async (): Promise<GitHubSyncRun> =>
  withSafeApiErrors("Unable to synchronize GitHub repositories.", async () => {
    const { data } = await apiClient.post<unknown>(
      "/api/admin/github/sync",
      undefined,
      { timeout: 300_000 },
    );
    if (
      !isSuccessEnvelope(data) ||
      !isRecord(data.data) ||
      !isSyncRun(data.data.run)
    ) {
      throw new GitHubPortfolioApiError(
        "The synchronization response was invalid.",
      );
    }
    return data.data.run;
  });

export const getGitHubSyncRun = async (
  id: string,
  signal?: AbortSignal,
): Promise<GitHubSyncRun> =>
  withSafeApiErrors("Unable to retrieve synchronization status.", async () => {
    const { data } = await apiClient.get<unknown>(
      `/api/admin/github/sync-runs/${encodeURIComponent(id)}`,
      signal ? { signal } : undefined,
    );
    if (
      !isSuccessEnvelope(data) ||
      !isRecord(data.data) ||
      !isSyncRun(data.data.run)
    ) {
      throw new GitHubPortfolioApiError(
        "The synchronization status response was invalid.",
      );
    }
    return data.data.run;
  });
