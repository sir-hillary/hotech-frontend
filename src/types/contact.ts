export interface ContactFormData {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  subject?: string;
  phone?: string;
  budget?: string;
}

/**
 * Flat backend response for POST /api/contact/ (B2 contract):
 * success bodies carry `message`, `leadId` and `qualificationStatus`;
 * failures carry `error` (from the API client) and/or a backend
 * `message` with optional per-field `errors` on validation failures.
 */
export interface ContactResponse {
  success: boolean;
  message?: string;
  leadId?: string;
  qualificationStatus?: string;
  error?: string;
  errors?: Record<string, string[]>;
}
