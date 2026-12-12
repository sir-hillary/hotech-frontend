import { useEffect, useRef, type ReactNode } from "react";
import { Maximize2, Minus, X } from "lucide-react";

const AdminRecordDrawer = ({
  children,
  title,
  minimized,
  onClose,
  onMinimize,
  onRestore,
}: {
  children: ReactNode;
  title: string;
  minimized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onRestore: () => void;
}) => {
  const drawerRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLButtonElement>(null);
  const openerFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (minimized) return;

    if (openerFocusRef.current === null) {
      openerFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    }
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      openerFocusRef.current?.focus();
    };
  }, [minimized]);

  const closeDrawer = () => {
    onClose();
    window.requestAnimationFrame(() => openerFocusRef.current?.focus());
  };

  useEffect(() => {
    if (minimized) restoreRef.current?.focus();
  }, [minimized]);

  useEffect(() => {
    if (minimized) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [minimized, onClose]);

  if (minimized) {
    return (
      <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-3 z-[60] flex items-center gap-2 rounded-xl border border-white/10 bg-[#111d2d]/95 p-2 shadow-xl backdrop-blur-md sm:right-6 lg:bottom-24">
        <button
          ref={restoreRef}
          type="button"
          onClick={onRestore}
          className="inline-flex max-w-48 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200"
        >
          <Maximize2 aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-200" />
          <span className="truncate">{title}</span>
        </button>
        <button
          type="button"
          onClick={closeDrawer}
          aria-label={`Close ${title}`}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-[#030914]/60 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeDrawer();
      }}
    >
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-record-drawer-title"
        className="flex h-full w-full max-w-3xl flex-col border-l border-white/10 bg-[#0b1524]/[0.98] shadow-[-18px_0_56px_-36px_rgba(0,0,0,0.8)] backdrop-blur-md"
      >
        <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 sm:px-6">
          <h2
            id="admin-record-drawer-title"
            className="truncate text-sm font-semibold text-slate-100"
          >
            {title}
          </h2>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onMinimize}
              aria-label={`Minimize ${title}`}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200"
            >
              <Minus aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={closeDrawer}
              aria-label={`Close ${title}`}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          {children}
        </div>
      </aside>
    </div>
  );
};

export default AdminRecordDrawer;
