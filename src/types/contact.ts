export interface ContactFormData {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  subject: string;
  phone?: string;
  budget?: string;
}
export interface ContactResponse {
  success: boolean;
  error?: string;
  data?: {
    success: boolean;
    message?: string;
    leadId?: string;
    qualificationStatus?: string;
    nextStep?: string;
  };
}
