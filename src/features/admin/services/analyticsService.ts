import { apiClient } from "../../../api/client";
import type { LeadAnalytics } from "../types/analytics";

export const getLeadAnalytics = async (): Promise<LeadAnalytics> => {
  const { data } = await apiClient.get<LeadAnalytics>("/api/crm/analytics");

  if (
    !data ||
    data.success !== true ||
    typeof data.message !== "string"
  ) {
    throw new Error("The analytics service returned an invalid response.");
  }

  return data;
};
