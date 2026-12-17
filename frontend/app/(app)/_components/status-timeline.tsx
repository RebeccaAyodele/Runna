import type { TaskStatus } from "@/lib/api";
import { isOffTrack, stageIndexFor, statusMeta, TASK_STAGES } from "@/lib/task-status";

const SHORT_LABELS: Record<string, string> = {
  open: "Open",
  claimed: "Claimed",
  in_progress: "Active",
  completed: "Proof",
  confirmed: "Done",
};

export function StatusTimeline({ status }: { status: TaskStatus }) {
  const meta = statusMeta(status);

  if (isOffTrack(status)) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-runna-danger/30 bg-runna-danger/5 p-4"
      >
        <span
          aria-hidden="true"
          className="mt-1.5 size-2.5 shrink-0 rounded-full bg-runna-danger"
        />
        <p className="text-sm leading-5 text-runna-ink">
          <span className="font-semibold text-runna-danger">{meta.label}.</span>{" "}
          {meta.hint}
        </p>
      </div>
    );
  }

  const currentIndex = stageIndexFor(status);

  return (
    <ol
      className="flex items-center justify-between"
      aria-label="Errand progress"
    >
      {TASK_STAGES.map((stage, index) => {
        const reached = index <= currentIndex;
        const isLast = index === TASK_STAGES.length - 1;
        return (
          <li
            key={stage.status}
            className={`flex items-center ${!isLast ? "flex-1" : ""}`}
          >
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`size-3.5 rounded-full transition-colors ${
                  reached ? "bg-runna-aqua" : "bg-[#DDE7F0]"
                }`}
              />
              <span
                className={`text-[11px] ${
                  reached
                    ? "font-bold text-runna-blue"
                    : "font-medium text-runna-muted"
                }`}
              >
                {SHORT_LABELS[stage.status] ?? stage.label}
                {index === currentIndex ? (
                  <span className="sr-only"> (current stage)</span>
                ) : null}
              </span>
            </div>
            {!isLast ? (
              <span
                aria-hidden="true"
                className={`mx-1.5 mb-4 h-0.5 flex-1 transition-colors ${
                  index < currentIndex ? "bg-runna-aqua" : "bg-[#E5EEF5]"
                }`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
