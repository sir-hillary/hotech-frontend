import { createContext, useContext } from "react";

export interface AdminUser {
  email: string;
}

export type AdminAuthStatus =
  | "checking"
  | "authenticated"
  | "unauthenticated"
  | "error";

interface AdminAuthContextValue {
  admin: AdminUser | null;
  status: AdminAuthStatus;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const AdminAuthContext = createContext<
  AdminAuthContextValue | undefined
>(undefined);

export const useAdminAuth = (): AdminAuthContextValue => {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider.");
  }

  return context;
};
