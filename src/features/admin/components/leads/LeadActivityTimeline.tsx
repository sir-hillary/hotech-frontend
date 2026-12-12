import { Activity, CircleDot, ListChecks } from "lucide-react";

import type { LeadActivity } from "../../types/leadDetails";

const formatEventType = (eventType: string): string =>
  eventType
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value: string): string | null => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const LeadActivityTimeline = ({ activity }: { activity: LeadActivity[] }) => {
  if (activity.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#101b2b]/70 px-5 py-10 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-slate-400">
          <Activity aria-hidden="true" className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-200">
          No activity yet
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          This lead has no recorded status or task history.
        </p>
      </div>
    );
  }

  return (
    <ol aria-label="Lead activity, newest first" className="relative space-y-0">
      {activity.map((event, index) => {
        const isTaskEvent = Boolean(event.taskId || event.taskTitle);
        const Icon = isTaskEvent ? ListChecks : CircleDot;
        const timestamp =
          typeof event.changedAt === "string"
            ? formatDate(event.changedAt)
            : null;
        const statusChange =
          event.previousStatus && event.newStatus
            ? `${event.previousStatus} → ${event.newStatus}`
            : event.newStatus || event.previousStatus;
        const title = isTaskEvent
          ? event.taskTitle || formatEventType(event.eventType)
          : statusChange || formatEventType(event.eventType);

        return (
          <li
            key={`${String(event.id ?? event.changedAt ?? event.eventType)}-${index}`}
            className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 pb-6 last:pb-0 sm:grid-cols-[2.75rem_minmax(0,1fr)] sm:gap-4"
          >
            {index < activity.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-[1.2rem] top-10 w-px bg-gradient-to-b from-white/15 to-white/[0.035] sm:left-[1.325rem]"
              />
            )}
            <span
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl border ${
                isTaskEvent
                  ? "border-blue-200/15 bg-blue-200/[0.07] text-blue-100"
                  : "border-cyan-200/15 bg-cyan-200/[0.07] text-cyan-100"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
            </span>
            <article className="min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p
                    className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      isTaskEvent ? "text-blue-200" : "text-cyan-200"
                    }`}
                  >
                    {isTaskEvent ? "Task history" : "Status change"}
                  </p>
                  <h3 className="mt-1 break-words text-sm font-semibold text-slate-100">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatEventType(event.eventType)}
                  </p>
                </div>
                {timestamp && event.changedAt && (
                  <time
                    dateTime={event.changedAt}
                    className="shrink-0 text-xs tabular-nums text-slate-400"
                  >
                    {timestamp}
                  </time>
                )}
              </div>

              {event.note && (
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                  {event.note}
                </p>
              )}
              {(event.changedBy || event.taskId) && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/[0.06] pt-2.5 text-xs text-slate-500">
                  {event.changedBy && <span>By {event.changedBy}</span>}
                  {event.taskId && <span>Task ID: {event.taskId}</span>}
                </div>
              )}
            </article>
          </li>
        );
      })}
    </ol>
  );
};

export default LeadActivityTimeline;
