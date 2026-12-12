export interface LeadDetailsLead {
  id: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  service?: string | null;
  budget?: unknown;
  message?: string | null;
  qualification_status?: string | null;
  priority?: string | null;
  qualification_errors?: unknown;
  next_action?: string | null;
  lead_status?: string | null;
  processed_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface LeadActivity {
  eventType: string;
  id?: string | number | null;
  previousStatus?: string | null;
  newStatus?: string | null;
  note?: string | null;
  changedBy?: string | null;
  changedAt?: string | null;
  taskId?: string | null;
  taskTitle?: string | null;
}

export interface LeadDetailsResponse {
  success: true;
  message: string;
  data: {
    lead: LeadDetailsLead;
    activity: LeadActivity[];
  };
}
