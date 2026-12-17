import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { ArrowLeftIcon, ImageIcon, StarIcon, VerifiedIcon } from "@/components/icons";
import { ApiError, getTask, type Task } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import {
  formatDateTime,
  formatDeadline,
  formatNaira,
  formatRating,
} from "@/lib/format";
import { DisputeSheet } from "../../_components/dispute-sheet";
import { RateTaskForm } from "../../_components/rate-task-form";
import { StatusTimeline } from "../../_components/status-timeline";
import { TaskActions, type ViewerRole } from "../../_components/task-actions";

export const dynamic = "force-dynamic";

type TaskPageProps = { params: Promise<{ id: string }> };

const DISPUTABLE_STATUSES = new Set(["claimed", "in_progress", "completed"]);

const TIER_SHORT: Record<string, string> = {
  new: "New",
  established: "Established",
  trusted: "Trusted",
};

function roleFor(task: Task, userId: string): ViewerRole {
  if (task.poster.id === userId) return "poster";
  if (task.doer?.id === userId) return "doer";
  return "visitor";
}

function parseRouteStops(locationName: string): {
  from: string;
  to: string | null;
} {
  const parts = locationName.split(/\s*(?:→|->| to )\s*/i).filter(Boolean);
  if (parts.length >= 2) {
    return { from: parts[0], to: parts.slice(1).join(" → ") };
  }
  return { from: locationName, to: null };
}

export default async function TaskPage({ params }: TaskPageProps) {
  const { id } = await params;
  const { token, user } = await requireUser();

  let task: Task;
  try {
    task = await getTask(token, id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const role = roleFor(task, user.id);
  const deadline = formatDeadline(task.deadlineAt);
  const posterRating = formatRating(task.poster.avgRating);
  const canDispute =
    DISPUTABLE_STATUSES.has(task.status) && role !== "visitor";
  const stops = parseRouteStops(task.locationName ?? "OAU Campus");

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-[480px] flex-col bg-white md:my-6 md:min-h-0 md:max-w-2xl md:overflow-hidden md:rounded-[28px] md:shadow-runna-card">
      {/* Cerulean Sky Visual Route Hero */}
      <header className="bg-runna-blue px-5 pt-5 pb-10 text-white md:px-7">
        <div className="flex items-center justify-between">
          <Link
            href="/explore"
            aria-label="Back to Explore"
            className="flex size-10 items-center justify-center rounded-full bg-white/16 text-white transition hover:bg-white/24"
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
          <span className="text-[15px] font-bold">Task Details</span>
          <span className="size-10" aria-hidden="true" />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-heading text-4xl font-extrabold tracking-tight tabular-nums">
            {formatNaira(task.totalPrice)}
          </p>
          {deadline ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-runna-coral px-3 py-1.5 text-xs font-bold text-white">
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" strokeLinecap="round" />
              </svg>
              {deadline}
            </span>
          ) : (
            <span className="rounded-full bg-white/16 px-3 py-1.5 text-xs font-semibold text-white">
              Flexible time
            </span>
          )}
        </div>

        <div className="mt-4 rounded-2xl bg-white/12 px-3.5 py-3">
          <svg
            aria-hidden="true"
            width="100%"
            height="18"
            viewBox="0 0 300 18"
          >
            <circle cx="8" cy="9" r="4.5" fill="#FFC107" />
            <line
              x1="19"
              y1="9"
              x2="281"
              y2="9"
              stroke="#7DD3FC"
              strokeWidth="2.4"
              className="route-dash-flow"
            />
            <circle
              cx="292"
              cy="9"
              r="4.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
            />
          </svg>
          <div className="mt-1 flex items-center justify-between gap-3 text-[13px] font-bold">
            <span className="truncate">A · {stops.from}</span>
            {stops.to ? (
              <span className="truncate text-right">B · {stops.to}</span>
            ) : null}
          </div>
        </div>
      </header>

      {/* Rising Pure White Sheet */}
      <main className="-mt-5 flex flex-1 flex-col gap-5 rounded-t-[28px] bg-white px-5 pt-6 pb-28 md:px-7 md:pb-8">
        <section aria-label="Progress">
          <StatusTimeline status={task.status} />
        </section>

        <div>
          <h1 className="font-heading text-[21px] leading-7 font-bold text-runna-ink">
            {task.title}
          </h1>
          <p className="mt-2 whitespace-pre-line text-[15.5px] leading-[23px] text-runna-slate">
            {task.description}
          </p>
        </div>

        {task.proofRequirement ? (
          <div className="flex items-start gap-3 rounded-2xl border-[1.5px] border-dashed border-runna-aqua bg-runna-blue-mist p-3.5">
            <svg
              aria-hidden="true"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mt-0.5 shrink-0 text-runna-blue"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <div>
              <h2 className="text-sm font-bold text-runna-blue">
                Proof required
              </h2>
              <p className="mt-0.5 text-[13.5px] leading-5 font-medium text-runna-ink">
                {task.proofRequirement}
              </p>
            </div>
          </div>
        ) : null}

        {task.proofPhotoUrl ? (
          <div className="rounded-2xl border border-runna-outline bg-runna-paper p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold text-runna-success">
              <ImageIcon className="size-4" />
              Submitted proof photo
            </h2>
            <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-xl bg-runna-blue-mist">
              <Image
                src={task.proofPhotoUrl}
                alt={`Proof photo for ${task.title}`}
                fill
                sizes="(min-width: 768px) 640px, 100vw"
                className="object-cover"
              />
            </div>
            {task.completedAt ? (
              <p className="mt-2 text-xs text-runna-muted">
                Submitted {formatDateTime(task.completedAt)}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Requester Card */}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-runna-paper px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              name={task.poster.fullName}
              src={task.poster.avatarUrl}
              size={42}
            />
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-bold text-runna-ink">
                {task.poster.fullName}
                {role === "poster" ? " (You)" : ""}
              </p>
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-runna-blue">
                <VerifiedIcon className="size-3.5" />
                {posterRating ? `${posterRating} rating` : "Verified OAU student"}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-runna-yellow-soft px-2.5 py-1 text-[11.5px] font-bold text-runna-yellow-text">
            <StarIcon className="size-3 text-amber-500" filled />
            {TIER_SHORT[task.poster.trustTier] ?? "New"}
          </span>
        </div>

        {canDispute ? (
          <div className="pt-1">
            <DisputeSheet taskId={task.id} />
          </div>
        ) : null}

        {task.status === "confirmed" && role !== "visitor" ? (
          <section className="pt-2">
            <RateTaskForm
              taskId={task.id}
              subject={role === "poster" ? task.doer : task.poster}
            />
          </section>
        ) : null}
      </main>

      {/* Sticky Bottom Thumb-Zone Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-runna-outline bg-white px-5 py-3 md:static md:max-w-none md:px-7 md:py-4">
        <TaskActions
          taskId={task.id}
          status={task.status}
          role={role}
          totalPrice={task.totalPrice}
          hasProofRequirement={Boolean(
            task.proofRequirement && task.proofRequirement.trim().length > 0,
          )}
        />
      </div>
    </div>
  );
}
