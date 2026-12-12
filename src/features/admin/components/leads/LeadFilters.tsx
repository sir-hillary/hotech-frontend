import { Search, X } from "lucide-react";

interface LeadFiltersProps {
  search: string;
  status: string;
  qualificationStatus: string;
  hasFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onQualificationStatusChange: (value: string) => void;
  onClear: () => void;
}

const selectClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-[#0b1524] px-3 text-sm text-slate-200 outline-none transition hover:border-white/20 focus:border-cyan-200/50 focus:ring-4 focus:ring-cyan-200/[0.07] sm:w-auto sm:min-w-40";

const LeadFilters = ({
  search,
  status,
  qualificationStatus,
  hasFilters,
  onSearchChange,
  onStatusChange,
  onQualificationStatusChange,
  onClear,
}: LeadFiltersProps) => (
  <section
    aria-label="Filter leads"
    className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#101b2b]/70 p-3 sm:flex-row sm:items-center sm:p-4"
  >
    <label className="relative min-w-0 flex-1">
      <span className="sr-only">Search leads by name or email</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
      />
      <input
        type="search"
        value={search}
        maxLength={100}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search name or email…"
        className="h-11 w-full rounded-xl border border-white/10 bg-[#0b1524] pl-10 pr-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-cyan-200/50 focus:ring-4 focus:ring-cyan-200/[0.07]"
      />
    </label>

    <label className="sm:w-auto">
      <span className="sr-only">Filter by lead status</span>
      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className={selectClassName}
      >
        <option value="">All statuses</option>
        <option value="NEW">New</option>
        <option value="CONTACTED">Contacted</option>
        <option value="CONVERTED">Converted</option>
        <option value="LOST">Lost</option>
      </select>
    </label>

    <label className="sm:w-auto">
      <span className="sr-only">Filter by qualification status</span>
      <select
        value={qualificationStatus}
        onChange={(event) =>
          onQualificationStatusChange(event.target.value)
        }
        className={selectClassName}
      >
        <option value="">All qualification</option>
        <option value="QUALIFIED">Qualified</option>
        <option value="NEEDS_REVIEW">Needs review</option>
      </select>
    </label>

    {hasFilters && (
      <button
        type="button"
        onClick={onClear}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 sm:w-auto"
      >
        <X aria-hidden="true" className="h-4 w-4" />
        Clear
      </button>
    )}
  </section>
);

export default LeadFilters;
