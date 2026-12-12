export interface LeadAnalytics {
  success: true;
  message: string;
  totalLeads?: unknown;
  qualifiedLeads?: unknown;
  needsReview?: unknown;
  convertedLeads?: unknown;
  lostLeads?: unknown;
  conversionRate?: unknown;
  leadsLast7Days?: unknown;
  leadsLast30Days?: unknown;
  byStatus?: unknown;
  byPriority?: unknown;
  generatedAt?: unknown;
}

export interface AnalyticsMetric {
  key: keyof Pick<
    LeadAnalytics,
    | "totalLeads"
    | "qualifiedLeads"
    | "needsReview"
    | "convertedLeads"
    | "lostLeads"
    | "conversionRate"
    | "leadsLast7Days"
    | "leadsLast30Days"
  >;
  label: string;
  description: string;
  accent: "cyan" | "blue" | "amber" | "emerald" | "rose" | "violet";
}
