import { Link, Navigate, useLocation } from "react-router-dom";

import { useAdminAuth } from "./adminAuthContext";

const RequireAdmin = ({ children }: { children: React.ReactNode }) => {
  const { status, error, refreshSession } = useAdminAuth();
  const location = useLocation();

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 text-slate-100">
        <p
          role="status"
          className="flex items-center gap-3 text-sm text-slate-300"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
          Verifying secure session…
        </p>
      </div>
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
      <div className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 text-slate-100">
        <section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101b2b] p-8 text-center shadow-2xl">
          <h1 className="text-xl font-semibold text-white">
            Session unavailable
          </h1>
          <p role="alert" className="mt-3 text-sm text-slate-400">
            {error || "Unable to verify your admin session."}
          </p>
          <button
            type="button"
            onClick={() => void refreshSession()}
            className="mt-6 rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 px-5 py-3 font-semibold text-slate-950 transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
          >
            Try again
          </button>
          <Link
            to="/admin/login"
            className="mt-4 block text-sm text-cyan-200 hover:text-white hover:underline"
          >
            Go to sign in
          </Link>
        </section>
      </div>
    );
  }

  return children;
};

export default RequireAdmin;
