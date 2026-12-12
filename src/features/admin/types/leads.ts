export type LeadRecord = Record<string, unknown>;

export interface LeadsPagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface LeadRetrievalResponse {
  success: true;
  message: string;
  data: LeadRecord[];
  pagination: LeadsPagination;
}

export interface LeadRetrievalFilters {
  page: number;
  limit: number;
  status?: "NEW" | "CONTACTED" | "CONVERTED" | "LOST";
  qualificationStatus?: "QUALIFIED" | "NEEDS_REVIEW";
  search?: string;
}

export interface LeadListContext {
  page: number;
  search: string;
  status?: LeadRetrievalFilters["status"];
  qualificationStatus?: LeadRetrievalFilters["qualificationStatus"];
}

export const isLeadListContext = (value: unknown): value is LeadListContext => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const context = value as Record<string, unknown>;
  const validStatus =
    context.status === undefined ||
    context.status === "NEW" ||
    context.status === "CONTACTED" ||
    context.status === "CONVERTED" ||
    context.status === "LOST";
  const validQualificationStatus =
    context.qualificationStatus === undefined ||
    context.qualificationStatus === "QUALIFIED" ||
    context.qualificationStatus === "NEEDS_REVIEW";

  return (
    Number.isInteger(context.page) &&
    Number(context.page) >= 1 &&
    typeof context.search === "string" &&
    validStatus &&
    validQualificationStatus
  );
};
