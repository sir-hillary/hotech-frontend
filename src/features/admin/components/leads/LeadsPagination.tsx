import { ChevronLeft, ChevronRight } from "lucide-react";

interface LeadsPaginationProps {
  page: number;
  totalPages: number;
  totalRecords: number;
  loading: boolean;
  onPageChange: (page: number) => void;
}

const LeadsPagination = ({
  page,
  totalPages,
  totalRecords,
  loading,
  onPageChange,
}: LeadsPaginationProps) => {
  const previousDisabled = loading || page <= 1;
  const nextDisabled = loading || totalPages === 0 || page >= totalPages;

  return (
    <nav
      aria-label="Lead pages"
      className="flex flex-col gap-3 border-t border-white/[0.08] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <p className="text-xs text-slate-500">
        Page <span className="font-medium text-slate-300">{page}</span> of{" "}
        <span className="font-medium text-slate-300">{totalPages}</span>
        <span className="px-2 text-slate-700">·</span>
        <span className="font-medium tabular-nums text-slate-300">
          {totalRecords.toLocaleString()}
        </span>{" "}
        total records
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={previousDisabled}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={nextDisabled}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
};

export default LeadsPagination;
