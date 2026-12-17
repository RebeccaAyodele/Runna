import Link from "next/link";
import { LocationIcon } from "@/components/icons";
import type { Task } from "@/lib/api";
import { formatDeadline, formatNaira, formatRelativeTime } from "@/lib/format";

export function isTaskUrgent(deadlineAt: string | null): boolean {
  if (!deadlineAt) return false;
  const due = new Date(deadlineAt).getTime();
  if (Number.isNaN(due)) return false;
  const diffMs = due - Date.now();
  return diffMs > 0 && diffMs <= 2 * 60 * 60 * 1000;
}

export function TaskCard({ task }: { task: Task }) {
  const deadline = formatDeadline(task.deadlineAt);
  const urgent = isTaskUrgent(task.deadlineAt);
  const topPay = task.totalPrice >= 1500;

  return (
    <Link
      href={`/tasks/${task.id}`}
      className="group flex w-full flex-col gap-2.5 rounded-[20px] border border-runna-blue/8 bg-white px-[18px] py-4 shadow-runna-card-soft transition-all duration-150 hover:-translate-y-0.5 hover:shadow-runna-card-hover active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="line-clamp-2 flex-1 text-[15.5px] leading-[21px] font-semibold text-runna-ink">
          {task.title}
        </h2>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 font-heading text-[14.5px] font-extrabold tabular-nums ${
            topPay
              ? "bg-runna-coral-soft text-runna-coral-text"
              : "bg-runna-blue-mist text-runna-blue"
          }`}
        >
          {formatNaira(task.totalPrice)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2.5">
        <span className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-medium text-runna-slate">
          <LocationIcon className="size-3.5 shrink-0 text-runna-blue" />
          <span className="truncate">{task.locationName ?? "OAU Campus"}</span>
        </span>

        <span
          className={`inline-flex shrink-0 items-center gap-1 text-[12.5px] ${
            urgent
              ? "font-bold text-runna-coral-text"
              : "font-semibold text-runna-muted"
          }`}
        >
          {urgent ? (
            <svg
              aria-hidden="true"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" />
            </svg>
          ) : null}
          {deadline ?? formatRelativeTime(task.createdAt)}
        </span>
      </div>
    </Link>
  );
}

export function TaskCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex w-full animate-pulse flex-col gap-3 rounded-[20px] border border-runna-outline bg-white px-[18px] py-4"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="h-5 w-2/3 rounded-lg bg-runna-blue-mist" />
        <span className="h-6 w-16 rounded-full bg-runna-blue-mist" />
      </div>
      <span className="h-4 w-1/2 rounded-lg bg-runna-blue-mist" />
    </div>
  );
}
