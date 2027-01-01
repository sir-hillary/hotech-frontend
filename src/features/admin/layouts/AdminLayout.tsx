import { useState, type ReactNode } from "react";
import { LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../auth/adminAuthContext";
import AdminDock from "../components/navigation/AdminDock";

const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { admin, logout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const pageTitle =
    location.pathname === "/admin"
      ? "Overview"
      : location.pathname === "/admin/leads"
        ? "Leads"
        : location.pathname.startsWith("/admin/leads/")
          ? "Lead details"
          : location.pathname === "/admin/settings"
            ? "Settings"
            : location.pathname === "/admin/projects" ? "Projects"
            : location.pathname.startsWith("/admin/github")
              ? "GitHub Portfolio"
            : "Admin workspace";

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError(null);

    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch (error: unknown) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again.",
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07111f] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_0%,rgba(8,145,178,0.08),transparent_35%),radial-gradient(ellipse_at_92%_30%,rgba(37,99,235,0.07),transparent_38%)]"
      />
      <div className="relative z-10">
        <header className="border-b border-white/10 bg-[#091321]/90 backdrop-blur-md">
          <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
            <div className="flex min-w-0 items-center gap-4 sm:gap-6">
              <img
                src="/brand/dark/favicon.svg"
                alt="Hotech"
                className="size-12 object-contain"
              />
              <span
                aria-hidden="true"
                className="hidden h-8 w-px bg-white/10 sm:block"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200 sm:text-[11px]">
                  Hotech Admin
                </p>
                <h1 className="truncate text-sm font-semibold text-slate-100 sm:mt-0.5 sm:text-base">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              <div className="hidden text-right sm:block">
                <p className="max-w-52 truncate text-sm font-medium text-slate-200">
                  {admin?.email}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Administrator
                </p>
              </div>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-200/15 bg-cyan-300/10 text-xs font-semibold uppercase text-cyan-100 sm:hidden"
              >
                {admin?.email.slice(0, 1) || "A"}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={loggingOut}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-rose-300/20 hover:bg-rose-300/[0.06] hover:text-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-60 sm:px-3.5 sm:text-sm"
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span>{loggingOut ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pb-36 lg:pt-11">
          {logoutError && (
            <p
              role="alert"
              className="mb-6 rounded-xl border border-rose-300/20 bg-rose-300/[0.07] px-4 py-3 text-sm text-rose-100"
            >
              {logoutError}
            </p>
          )}
          {children}
        </main>
      </div>
      <AdminDock />
    </div>
  );
};

export default AdminLayout;
