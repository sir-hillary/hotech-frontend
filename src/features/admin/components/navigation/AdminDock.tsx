import { useEffect, useState } from "react";
import {
  Bot,
  PanelsTopLeft,
  Command,
  Github,
  LayoutGrid,
  LayoutDashboard,
  Settings2,
  UsersRound,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import AdminLauncher from "./AdminLauncher";

const navigationItems = [
  { label: "Overview", icon: LayoutDashboard, to: "/admin" },
  { label: "Leads", icon: UsersRound, to: "/admin/leads" },
  { label: "GitHub", icon: Github, to: "/admin/github" },
  { label: "Projects", icon: PanelsTopLeft, to: "/admin/projects" },
  { label: "AI Insights", icon: Bot },
  { label: "Settings", icon: Settings2, to: "/admin/settings" },
] as const;

const AdminDock = () => {
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setLauncherOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const time = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
  const date = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(now);

  return (
    <>
      <nav
        aria-label="Admin taskbar"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b1524]/90 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md lg:px-5"
      >
        <div className="mx-auto grid min-h-[68px] max-w-[1600px] grid-cols-[auto_1fr] items-center gap-2 sm:gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setLauncherOpen(true)}
              aria-label="Open quick launcher (Ctrl+K)"
              title="Quick launcher · Ctrl+K"
              className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-transparent text-cyan-100 transition hover:border-white/10 hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-200/20 bg-cyan-200/[0.08] transition group-hover:bg-cyan-200/[0.14]">
                <LayoutGrid aria-hidden="true" className="h-4 w-4" />
              </span>
            </button>
            <span className="ml-1 hidden items-center gap-1 text-[10px] text-slate-500 xl:inline-flex">
              <Command aria-hidden="true" className="h-3 w-3" />
              K
            </span>
          </div>

          <ul className="flex min-w-0 items-center justify-end gap-0.5 sm:justify-center sm:gap-1">
            {navigationItems.map(({ label, icon: Icon, ...destination }) => (
              <li key={label} className="flex min-w-0 justify-center">
                {"to" in destination ? (
                  <NavLink
                    to={destination.to}
                    end
                    aria-label={label}
                    className={({ isActive }) =>
                      `group relative flex h-12 min-w-9 flex-col items-center justify-center gap-1 rounded-lg px-0.5 text-[9px] font-medium transition-colors duration-150 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-200 sm:min-w-12 sm:px-2 sm:text-[10px] lg:h-12 lg:min-w-12 ${
                        isActive
                          ? "bg-cyan-200/[0.09] text-cyan-100"
                          : "text-slate-400 hover:bg-white/[0.045] hover:text-white"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                        <span className="leading-none max-[380px]:hidden">{label}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-0.5 h-0.5 w-5 rounded-full bg-cyan-300"
                          />
                        )}
                        <span className="pointer-events-none absolute bottom-[calc(100%+0.65rem)] left-1/2 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-white/10 bg-[#152238] px-2.5 py-1.5 text-xs font-medium text-slate-100 opacity-0 shadow-lg transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 lg:block">
                          {label}
                        </span>
                      </>
                    )}
                  </NavLink>
                ) : (
                  <span
                    aria-disabled="true"
                    aria-label={`${label}, coming soon`}
                    tabIndex={0}
                    title={`${label} — coming soon`}
                    className="group relative flex h-12 min-w-9 cursor-default flex-col items-center justify-center gap-1 rounded-lg px-0.5 text-[9px] font-medium text-slate-600 outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/70 sm:min-w-12 sm:px-2 sm:text-[10px]"
                  >
                    <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                    <span className="leading-none max-[380px]:hidden">{label}</span>
                    <span className="pointer-events-none absolute bottom-[calc(100%+0.65rem)] left-1/2 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-white/10 bg-[#152238] px-2.5 py-1.5 text-xs font-medium text-slate-300 opacity-0 shadow-lg transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 lg:block">
                      {label} · coming soon
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ul>

          <aside
            aria-label="System tray"
            className="hidden items-center justify-end gap-4 lg:flex"
          >
            <div className="flex items-center gap-3 border-r border-white/10 pr-4">
              <span
                title="n8n health is not monitored by the current backend."
                className="inline-flex items-center gap-1.5 text-[10px] text-slate-400"
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                n8n · unmonitored
              </span>
              <span
                title="No Ollama health integration is configured."
                className="inline-flex items-center gap-1.5 text-[10px] text-slate-400"
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                Ollama · not configured
              </span>
            </div>
            <time
              dateTime={now.toISOString()}
              className="min-w-[5.5rem] text-right leading-tight"
              aria-label={`Local time ${time}, ${date}`}
            >
              <span className="block text-xs font-medium tabular-nums text-slate-200">
                {time}
              </span>
              <span className="mt-1 block text-[10px] text-slate-500">
                {date}
              </span>
            </time>
          </aside>
        </div>
      </nav>

      <AdminLauncher
        open={launcherOpen}
        onClose={() => setLauncherOpen(false)}
      />
    </>
  );
};

export default AdminDock;
