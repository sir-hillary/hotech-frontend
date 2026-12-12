import { apiClient } from "../../../api/client";
import type {
  LeadActivity,
  LeadDetailsLead,
  LeadDetailsResponse,
} from "../types/leadDetails";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isOptionalNullableString = (
  value: unknown,
  record: Record<string, unknown>,
  key: string,
): boolean =>
  !(key in record) || value === null || typeof value === "string";

const isLead = (value: unknown): value is LeadDetailsLead => {
  if (!isRecord(value) || typeof value.id !== "string") return false;

  return [
    "name",
    "email",
    "phone",
    "service",
    "message",
    "qualification_status",
    "priority",
    "next_action",
    "lead_status",
    "processed_at",
    "created_at",
    "updated_at",
  ].every((key) => isOptionalNullableString(value[key], value, key));
};

const isActivity = (value: unknown): value is LeadActivity => {
  if (!isRecord(value) || typeof value.eventType !== "string") return false;

  const validId =
    !("id" in value) ||
    value.id === null ||
    typeof value.id === "string" ||
    typeof value.id === "number";

  return (
    validId &&
    [
      "previousStatus",
      "newStatus",
      "note",
      "changedBy",
      "changedAt",
      "taskId",
      "taskTitle",
    ].every((key) => isOptionalNullableString(value[key], value, key))
  );
};

export const getLeadDetails = async (
  leadId: string,
  signal?: AbortSignal,
): Promise<LeadDetailsResponse> => {
  const { data } = await apiClient.get<unknown>(
    `/api/crm/leads/${encodeURIComponent(leadId)}`,
    signal ? { signal } : undefined,
  );

  if (
    !isRecord(data) ||
    data.success !== true ||
    typeof data.message !== "string" ||
    !isRecord(data.data) ||
    !isLead(data.data.lead) ||
    !Array.isArray(data.data.activity) ||
    !data.data.activity.every(isActivity)
  ) {
    throw new Error("The lead details service returned an invalid response.");
  }

  return {
    success: true,
    message: data.message,
    data: {
      lead: data.data.lead,
      activity: data.data.activity,
    },
  };
};
