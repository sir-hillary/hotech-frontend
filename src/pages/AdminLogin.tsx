import { useState, type FormEvent } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/AdminAuthContext";

interface LoginRouteState {
  from?: unknown;
}

const AdminLogin = () => {
  const { login, status, error: sessionError, refreshSession } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const requestedPath = (location.state as LoginRouteState | null)?.from;
  const redirectPath =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/admin") &&
    requestedPath !== "/admin/login"
      ? requestedPath
      : "/admin";

  if (status === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-hotech-bg px-4 text-hotech-text">
        <p role="status" className="text-sm text-hotech-text-muted">
          Checking admin session…
        </p>
      </main>
    );
  }

  if (status === "authenticated") {
    return <Navigate to={redirectPath} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setLoginError(null);

    try {
      await login(email.trim(), password);
      setPassword("");
      navigate(redirectPath, { replace: true });
    } catch (submitError: unknown) {
      setLoginError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-hotech-bg px-4 py-12 text-hotech-text">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-hotech-accent/10 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-hotech-accent-secondary/10 blur-3xl" />
      </div>

      <section className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold tracking-[0.2em] text-hotech-text"
        >
          <span className="text-hotech-accent">H</span>OTECH
          <span className="font-normal tracking-normal text-hotech-text-subtle">
            STUDIO
          </span>
        </Link>

        <div className="rounded-3xl border border-hotech-border bg-hotech-surface p-7 shadow-xl sm:p-9">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-hotech-accent/10 text-hotech-accent">
            <ShieldCheck aria-hidden="true" className="h-6 w-6" />
          </div>

          <p className="text-sm font-semibold uppercase tracking-wider text-hotech-accent">
            Admin access
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Sign in to Hotech
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-hotech-text-muted">
            Use your administrator account to continue to the private workspace.
          </p>

          {sessionError && (
            <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-hotech-text-muted">
              <p role="alert">{sessionError}</p>
              <button
                type="button"
                onClick={() => void refreshSession()}
                className="mt-2 font-semibold text-hotech-accent hover:underline"
              >
                Retry session check
              </button>
            </div>
          )}

          {loginError && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-300"
            >
              {loginError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-medium text-hotech-text-muted"
              >
                Email address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-hotech-border bg-hotech-bg px-4 py-3.5 text-hotech-text outline-none transition focus:border-hotech-focus focus:ring-2 focus:ring-hotech-focus/15"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-medium text-hotech-text-muted"
              >
                Password
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-hotech-border bg-hotech-bg px-4 py-3.5 text-hotech-text outline-none transition focus:border-hotech-focus focus:ring-2 focus:ring-hotech-focus/15"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-hotech-accent px-5 py-3.5 font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in…" : "Sign in"}
              {!submitting && (
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-hotech-text-subtle">
            This area is restricted to authorized administrators.
          </p>
        </div>
      </section>
    </main>
  );
};

export default AdminLogin;
