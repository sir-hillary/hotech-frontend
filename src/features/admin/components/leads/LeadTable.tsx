import { Link, useLocation } from "react-router-dom";

import type { LeadListContext, LeadRecord } from "../../types/leads";

const preferredColumnOrder = [
  "name",
  "email",
  "phone",
  "service",
  "status",
  "qualificationstatus",
  "priority",
  "createdat",
];

const normalizeKey = (key: string): string =>
  key.toLowerCase().replace(/[^a-z0-9]/g, "");

const getColumns = (leads: LeadRecord[]): string[] => {
  const keys = new Set(leads.flatMap((lead) => Object.keys(lead)));
  const actualKeys = [...keys];

  return actualKeys.sort((left, right) => {
    const leftIndex = preferredColumnOrder.indexOf(normalizeKey(left));
    const rightIndex = preferredColumnOrder.indexOf(normalizeKey(right));
    const leftRank = leftIndex < 0 ? Number.MAX_SAFE_INTEGER : leftIndex;
    const rightRank = rightIndex < 0 ? Number.MAX_SAFE_INTEGER : rightIndex;

    return leftRank - rightRank || left.localeCompare(right);
  });
};

const formatColumnLabel = (key: string): string =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";

  try {
    return JSON.stringify(value);
  } catch {
    return "—";
  }
};

const statusClassName = (value: string): string => {
  switch (value.toUpperCase()) {
    case "NEW":
      return "border-cyan-200/15 bg-cyan-200/[0.08] text-cyan-100";
    case "CONTACTED":
      return "border-blue-200/15 bg-blue-200/[0.08] text-blue-100";
    case "CONVERTED":
    case "QUALIFIED":
      return "border-emerald-200/15 bg-emerald-200/[0.08] text-emerald-100";
    case "LOST":
      return "border-rose-200/15 bg-rose-200/[0.08] text-rose-100";
    case "NEEDS_REVIEW":
      return "border-amber-200/15 bg-amber-200/[0.08] text-amber-100";
    case "HIGH":
      return "border-amber-200/15 bg-amber-200/[0.08] text-amber-100";
    case "MEDIUM":
      return "border-sky-200/15 bg-sky-200/[0.08] text-sky-100";
    case "UNASSESSED":
      return "border-slate-200/10 bg-slate-200/[0.05] text-slate-300";
    default:
      return "border-white/10 bg-white/[0.04] text-slate-300";
  }
};

const renderValue = (key: string, value: unknown) => {
  const text = formatValue(value);
  const normalizedKey = normalizeKey(key);
  const shouldBadge =
    typeof value === "string" &&
    (normalizedKey.includes("status") || normalizedKey.includes("priority"));

  if (shouldBadge) {
    return (
      <span
        className={`inline-flex max-w-full items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${statusClassName(text)}`}
      >
        <span className="truncate">{text.replaceAll("_", " ")}</span>
      </span>
    );
  }

  if (normalizedKey.includes("email") && typeof value === "string") {
    return (
      <a
        href={`mailto:${value}`}
        className="text-cyan-100 decoration-cyan-100/30 underline-offset-4 hover:underline"
      >
        {text}
      </a>
    );
  }

  if (
    typeof value === "string" &&
    (normalizedKey.includes("date") || normalizedKey.endsWith("at"))
  ) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return (
        <time dateTime={value} className="whitespace-nowrap">
          {new Intl.DateTimeFormat(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(date)}
        </time>
      );
    }
  }

  return text;
};

const LeadTable = ({
  leads,
  loading,
  listContext,
}: {
  leads: LeadRecord[];
  loading: boolean;
  listContext: LeadListContext;
}) => {
  const location = useLocation();
  const columns = getColumns(leads);
  const linkedColumn =
    columns.find((column) => normalizeKey(column) === "name") ??
    columns.find((column) => normalizeKey(column) === "id");

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="whitespace-nowrap border-b border-white/[0.08] px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 first:pl-6"
                >
                  {formatColumnLabel(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leads.map((lead, index) => (
              <tr
                key={typeof lead.id === "string" ? lead.id : index}
                className="transition-colors hover:bg-white/[0.025]"
              >
                {columns.map((column) => (
                  <td
                    key={column}
                    className="max-w-72 border-b border-white/[0.055] px-5 py-4 text-sm text-slate-300 first:pl-6"
                  >
                    <span className="block truncate">
                      {typeof lead.id === "string" &&
                      column === linkedColumn ? (
                        <Link
                          to={`/admin/leads/${encodeURIComponent(lead.id)}`}
                          state={{
                            leadsListContext: listContext,
                            backgroundLocation: location,
                          }}
                          aria-label={`View details for ${typeof lead.name === "string" ? lead.name : "this lead"}`}
                          className="font-medium text-slate-100 underline decoration-white/15 underline-offset-4 transition hover:text-cyan-100 hover:decoration-cyan-200/50 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
                        >
                          {renderValue(column, lead[column])}
                        </Link>
                      ) : (
                        renderValue(column, lead[column])
                      )}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-white/[0.07] md:hidden">
        {leads.map((lead, index) => (
          <article
            key={typeof lead.id === "string" ? lead.id : index}
            className="space-y-3 px-4 py-4"
          >
            {columns.map((column) => (
              <div
                key={column}
                className="flex items-start justify-between gap-4 text-sm"
              >
                <span className="shrink-0 text-xs text-slate-500">
                  {formatColumnLabel(column)}
                </span>
                <span className="min-w-0 text-right text-slate-200">
                  {typeof lead.id === "string" &&
                  column === linkedColumn ? (
                    <Link
                      to={`/admin/leads/${encodeURIComponent(lead.id)}`}
                      state={{
                        leadsListContext: listContext,
                        backgroundLocation: location,
                      }}
                      aria-label={`View details for ${typeof lead.name === "string" ? lead.name : "this lead"}`}
                      className="font-medium text-cyan-100 underline decoration-cyan-200/20 underline-offset-4 hover:decoration-cyan-200/60 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
                    >
                      {renderValue(column, lead[column])}
                    </Link>
                  ) : (
                    renderValue(column, lead[column])
                  )}
                </span>
              </div>
            ))}
          </article>
        ))}
      </div>
      {loading && leads.length > 0 && (
        <div
          role="status"
          className="border-t border-white/[0.07] px-5 py-3 text-center text-xs text-cyan-100"
        >
          Updating leads…
        </div>
      )}
    </>
  );
};

export default LeadTable;
