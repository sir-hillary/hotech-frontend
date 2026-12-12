import { apiClient } from "../../../api/client";
import type {
  LeadRecord,
  LeadRetrievalFilters,
  LeadRetrievalResponse,
} from "../types/leads";

const isRecord = (value: unknown): value is LeadRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isPagination = (
  value: unknown,
): value is LeadRetrievalResponse["pagination"] => {
  if (!isRecord(value)) return false;

  return (
    Number.isInteger(value.page) &&
    Number(value.page) >= 1 &&
    Number.isInteger(value.limit) &&
    Number(value.limit) >= 1 &&
    Number.isInteger(value.totalRecords) &&
    Number(value.totalRecords) >= 0 &&
    Number.isInteger(value.totalPages) &&
    Number(value.totalPages) >= 0
  );
};

export const getLeads = async (
  filters: LeadRetrievalFilters,
  signal?: AbortSignal,
): Promise<LeadRetrievalResponse> => {
  const { data } = await apiClient.get<unknown>("/api/crm/leads", {
    params: filters,
    ...(signal ? { signal } : {}),
  });

  if (
    !isRecord(data) ||
    data.success !== true ||
    typeof data.message !== "string" ||
    !Array.isArray(data.data) ||
    !data.data.every(isRecord) ||
    !isPagination(data.pagination)
  ) {
    throw new Error("The lead service returned an invalid response.");
  }

  return {
    success: true,
    message: data.message,
    data: data.data,
    pagination: data.pagination,
  };
};
