export type RepositoryReviewStatus = "pending" | "approved" | "rejected";

export type RepositoryPublicationStatus =
  | "unpublished"
  | "published"
  | "withdrawn";

export type RepositoryAvailabilityStatus =
  | "available"
  | "missing_from_full_snapshot";

export type RepositoryFilter =
  | "all"
  | RepositoryReviewStatus
  | "published"
  | "unpublished"
  | "missing";

export type SyncRunStatus = "running" | "succeeded" | "partial" | "failed";

export type SyncFailureCategory =
  | "rate_limited"
  | "authentication"
  | "permission_denied"
  | "network"
  | "invalid_response"
  | "api_error"
  | "database"
  | "interrupted"
  | "unknown";

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicPortfolioProject {
  id: string;
  title: string;
  description: string;
  category: string | null;
  techStack: string[];
  imageUrl: string | null;
  demoUrl: string | null;
  repositoryUrl: string;
  featured: boolean;
  displayOrder: number;
  language: string | null;
  topics: string[];
}

export interface AdminRepository {
  id: string;
  github_repository_id: string;
  github_node_id: string | null;
  owner_github_id: string;
  owner_login: string;
  repository_name: string;
  full_name: string;
  private: boolean;
  visibility: "public" | "private" | "internal" | null;
  html_url: string;
  description: string | null;
  homepage_url: string | null;
  language: string | null;
  topics: string[];
  is_fork: boolean;
  is_archived: boolean;
  is_disabled: boolean;
  default_branch: string | null;
  license_spdx_id: string | null;
  stargazers_count: string;
  forks_count: string;
  open_issues_count: string;
  size_kb: string;
  github_created_at: string | null;
  github_updated_at: string | null;
  github_pushed_at: string | null;
  legacy_project_key: string | null;
  editorial_title: string | null;
  editorial_summary: string | null;
  category: string | null;
  tech_stack: string[];
  image_url: string | null;
  demo_url: string | null;
  featured: boolean;
  display_order: number;
  review_status: RepositoryReviewStatus;
  review_note: string | null;
  reviewed_at: string | null;
  publication_status: RepositoryPublicationStatus;
  published_at: string | null;
  editorial_updated_at: string;
  availability_status: RepositoryAvailabilityStatus;
  missing_since: string | null;
  first_discovered_at: string;
  last_seen_at: string;
  last_synced_at: string;
  last_seen_sync_run_id: string;
}

export interface GitHubSyncRun {
  id: string;
  sync_state_id: string;
  owner_github_id: string;
  source: "manual" | "n8n" | "scheduled";
  mode: "full_snapshot";
  status: SyncRunStatus;
  started_at: string;
  completed_at: string | null;
  pages_completed: number;
  repositories_seen: number;
  repositories_inserted: number;
  repositories_updated: number;
  repositories_marked_missing: number;
  full_snapshot_completed: boolean;
  failure_category: SyncFailureCategory | null;
}

export interface SynchronizationResult {
  run: GitHubSyncRun;
}

export interface PortfolioApiErrorResponse {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
  data?: {
    runId?: string;
    status?: Exclude<SyncRunStatus, "running">;
  };
}

export type RepositoryPage = {
  repositories: AdminRepository[];
  pagination: PaginationMetadata;
};

export type PublicPortfolioPage = {
  projects: PublicPortfolioProject[];
  pagination: PaginationMetadata;
};

export type SyncRunPage = {
  runs: GitHubSyncRun[];
  pagination: PaginationMetadata;
};
