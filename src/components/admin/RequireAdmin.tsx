import { Link, Navigate, useLocation } from "react-router-dom";

import { useAdminAuth } from "../../auth/AdminAuthContext";

const RequireAdmin = ({ children }: { children: React.ReactNode }) => {
  const { status, error, refreshSession } = useAdminAuth();
  const location = useLocation();

  if (status === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-hotech-bg px-4 text-hotech-text">
        <p role="status" className="text-sm text-hotech-text-muted">
          Checking admin session…
        </p>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-hotech-bg px-4 text-hotech-text">
        <section className="w-full max-w-md rounded-3xl border border-hotech-border bg-hotech-surface p-8 text-center shadow-xl">
          <h1 className="text-xl font-semibold">Session unavailable</h1>
          <p role="alert" className="mt-3 text-sm text-hotech-text-muted">
            {error || "Unable to verify your admin session."}
          </p>
          <button
            type="button"
            onClick={() => void refreshSession()}
            className="mt-6 rounded-xl bg-hotech-accent px-5 py-3 font-semibold text-white transition hover:brightness-95"
          >
            Try again
          </button>
          <Link
            to="/admin/login"
            className="mt-4 block text-sm text-hotech-accent hover:underline"
          >
            Go to sign in
          </Link>
        </section>
      </main>
    );
  }

  return children;
};

export default RequireAdmin;
