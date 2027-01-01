import axios from "axios";
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { apiClient } from "../../../api/client";
import { getApiErrorMessage } from "../../../api/apiError";
import {
  AdminAuthContext,
  type AdminAuthStatus,
  type AdminUser,
} from "./adminAuthContext";

interface AdminAuthResponse {
  success?: boolean;
  admin?: {
    email?: string;
  };
  message?: string;
}

const parseAdminResponse = (
  response: AdminAuthResponse,
): AdminUser | null => {
  if (
    response.success !== true ||
    typeof response.admin?.email !== "string" ||
    response.admin.email.length === 0
  ) {
    return null;
  }

  return { email: response.admin.email };
};

export const AdminAuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<AdminAuthStatus>("checking");
  const [error, setError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    setStatus("checking");
    setError(null);

    try {
      const { data } = await apiClient.get<AdminAuthResponse>(
        "/api/admin/auth/session",
      );
      const currentAdmin = parseAdminResponse(data);

      if (!currentAdmin) {
        setAdmin(null);
        setStatus("error");
        setError("The server returned an invalid session response.");
        return;
      }

      setAdmin(currentAdmin);
      setStatus("authenticated");
    } catch (requestError: unknown) {
      setAdmin(null);

      if (
        axios.isAxiosError(requestError) &&
        requestError.response?.status === 401
      ) {
        setStatus("unauthenticated");
        return;
      }

      setStatus("error");
      setError(
        getApiErrorMessage(
          requestError,
          "Unable to verify your admin session. Please try again.",
        ),
      );
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    let response: AdminAuthResponse;

    try {
      const result = await apiClient.post<AdminAuthResponse>(
        "/api/admin/auth/login",
        { email, password },
      );
      response = result.data;
    } catch (requestError: unknown) {
      throw new Error(
        getApiErrorMessage(
          requestError,
          "Unable to sign in. Please try again.",
        ),
      );
    }

    const authenticatedAdmin = parseAdminResponse(response);

    if (!authenticatedAdmin) {
      throw new Error(response.message || "Unable to sign in.");
    }

    // A successful login response alone does not prove the browser kept the cookie.
    const session = await apiClient
      .get<AdminAuthResponse>("/api/admin/auth/session")
      .catch((error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          throw new Error("Your browser did not retain the session. Allow cookies for this site and try again.");
        }
        throw new Error("Unable to confirm your session. Please try again.");
      });
    const confirmed = parseAdminResponse(session.data);
    if (!confirmed || confirmed.email !== authenticatedAdmin.email) {
      throw new Error("Unable to confirm your session. Please try again.");
    }

    setAdmin(confirmed);
    setError(null);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/api/admin/auth/logout");
    } catch (requestError: unknown) {
      throw new Error(
        getApiErrorMessage(
          requestError,
          "Unable to sign out. Please try again.",
        ),
      );
    }

    setAdmin(null);
    setError(null);
    setStatus("unauthenticated");
  }, []);

  useEffect(() => {
    const interceptorId = apiClient.interceptors.response.use(
      (response) => response,
      (requestError: unknown) => {
        if (
          axios.isAxiosError(requestError) &&
          requestError.response?.status === 401 &&
          (requestError.config?.url?.startsWith("/api/admin/") ||
            requestError.config?.url?.startsWith("/api/crm/"))
        ) {
          setAdmin(null);
          setError(null);
          setStatus("unauthenticated");
        }

        return Promise.reject(requestError);
      },
    );

    return () => {
      apiClient.interceptors.response.eject(interceptorId);
    };
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  return (
    <AdminAuthContext.Provider
      value={{ admin, status, error, login, logout, refreshSession }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};
