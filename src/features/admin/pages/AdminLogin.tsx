import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/adminAuthContext";
import hotechLogo from "../../../assets/logo_dark.png";

interface LoginRouteState {
  from?: unknown;
}

const AdminLogin = () => {
  const { login, status, error: sessionError, refreshSession } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 text-slate-100">
        <p
          role="status"
          className="flex items-center gap-3 text-sm text-slate-300"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
          Verifying secure session…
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

  const clearLoginError = () => {
    if (loginError) {
      setLoginError(null);
    }
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#07111f] px-4 py-8 text-slate-100 selection:bg-cyan-300/30 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_18%,rgba(12,74,110,0.28),transparent_38%),radial-gradient(ellipse_at_82%_75%,rgba(29,78,216,0.18),transparent_40%),linear-gradient(135deg,#07111f_0%,#0a1424_48%,#07111f_100%)]" />
        <div className="absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute -right-36 bottom-0 h-[30rem] w-[30rem] rounded-full bg-blue-600/10 blur-[130px]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(rgba(148,163,184,0.45)_0.7px,transparent_0.7px)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
      </div>

      <div className="w-full max-w-6xl">
        <div className="mb-9 flex items-center justify-between sm:mb-12">
          <img
            src={hotechLogo}
            alt="Hotech"
            className="h-[3.75rem] w-24 object-cover object-center sm:h-[4.375rem] sm:w-28"
          />
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300 sm:inline-flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Secure administrator access
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.88fr] lg:gap-16">
          <section className="hidden max-w-xl lg:block">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[0.06] px-3.5 py-2 text-xs font-semibold tracking-wide text-cyan-100">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-cyan-300" />
              HOTECH admin workspace
            </div>
            <h1 className="max-w-lg text-5xl font-semibold leading-[1.12] tracking-[-0.045em] text-white xl:text-6xl">
              Your business,
              <span className="mt-2 block bg-gradient-to-r from-cyan-200 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                intelligently managed.
              </span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
              A clearer view of your leads and the work that moves your
              business forward.
            </p>

            <div className="relative mt-12 max-w-md overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.015] p-6 shadow-[0_24px_80px_-40px_rgba(34,211,238,0.35)] backdrop-blur-xl">
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-14 h-40 w-40 rounded-full border border-cyan-200/10"
              />
              <div
                aria-hidden="true"
                className="absolute -right-2 -top-6 h-24 w-24 rounded-full border border-cyan-200/10"
              />
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cyan-200/15 bg-cyan-300/10 text-cyan-200">
                  <KeyRound aria-hidden="true" className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    One secure place to focus
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-slate-400">
                    Your private workspace is protected with encrypted,
                    HttpOnly session cookies.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-2 border-t border-white/[0.08] pt-5 text-xs text-slate-500">
                <LockKeyhole aria-hidden="true" className="h-3.5 w-3.5" />
                Private by design
              </div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-[28rem]">
            <div className="rounded-[1.75rem] border border-white/[0.12] bg-slate-900/65 p-6 shadow-[0_32px_100px_-40px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-9">
              <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-200/15 bg-gradient-to-br from-cyan-300/15 to-blue-500/10 text-cyan-200 shadow-inner shadow-white/[0.04]">
                <LockKeyhole aria-hidden="true" className="h-5 w-5" />
              </div>

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
                Administrator sign in
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                Welcome back
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Sign in to continue to your Hotech workspace.
              </p>

              {sessionError && (
                <div className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] p-4 text-sm text-amber-100">
                  <p role="alert">{sessionError}</p>
                  <button
                    type="button"
                    onClick={() => void refreshSession()}
                    className="mt-2 font-semibold text-cyan-200 underline decoration-cyan-200/40 underline-offset-4 transition hover:text-white"
                  >
                    Retry session check
                  </button>
                </div>
              )}

              {loginError && (
                <div
                  id="login-error"
                  role="alert"
                  aria-live="assertive"
                  className="mt-6 rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm leading-5 text-rose-100"
                >
                  {loginError}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-7 space-y-5"
                aria-busy={submitting}
              >
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    Email address
                  </label>
                  <div className="group relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-cyan-200"
                    />
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      placeholder="name@company.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        clearLoginError();
                      }}
                      aria-invalid={Boolean(loginError)}
                      aria-describedby={
                        loginError ? "login-error" : undefined
                      }
                      className="w-full rounded-xl border border-white/[0.12] bg-[#080f1c]/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-cyan-300/60 focus:bg-[#080f1c] focus:ring-4 focus:ring-cyan-300/[0.08]"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="block text-sm font-medium text-slate-200"
                    >
                      Password
                    </label>
                  </div>
                  <div className="group relative">
                    <LockKeyhole
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-cyan-200"
                    />
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        clearLoginError();
                      }}
                      aria-invalid={Boolean(loginError)}
                      aria-describedby={
                        loginError ? "login-error" : undefined
                      }
                      className="w-full rounded-xl border border-white/[0.12] bg-[#080f1c]/80 py-3.5 pl-11 pr-12 text-sm text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-cyan-300/60 focus:bg-[#080f1c] focus:ring-4 focus:ring-cyan-300/[0.08]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="h-[18px] w-[18px]" />
                      ) : (
                        <Eye aria-hidden="true" className="h-[18px] w-[18px]" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-[0_10px_28px_-12px_rgba(34,211,238,0.65)] transition duration-200 hover:-translate-y-0.5 hover:from-cyan-200 hover:to-sky-300 hover:shadow-[0_14px_34px_-12px_rgba(34,211,238,0.75)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950"
                      />
                      Signing in…
                    </>
                  ) : (
                    <>
                      Sign in securely
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 flex items-center justify-center gap-2 border-t border-white/[0.08] pt-5 text-xs text-slate-500">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 text-slate-400" />
                Restricted to authorized administrators
              </div>
            </div>
            <p className="mt-5 text-center text-xs text-slate-600">
              Hotech Studios <span className="px-1.5 text-slate-700">·</span>{" "}
              Secure workspace
            </p>
          </section>
        </div>
      </div>
    </main>
  );
};

export default AdminLogin;
