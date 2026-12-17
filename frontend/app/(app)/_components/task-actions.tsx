"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import {
  claimTaskAction,
  completeWithoutProofAction,
  confirmTaskAction,
  startTaskAction,
} from "@/app/(app)/actions";
import type { TaskStatus } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import type { ActionResult } from "@/lib/validation";

export type ViewerRole = "poster" | "doer" | "visitor";

type Cta =
  | {
      kind: "action";
      label: string;
      pendingLabel: string;
      nextStatus: TaskStatus;
      becomesDoer?: boolean;
      run: (taskId: string) => Promise<ActionResult>;
    }
  | { kind: "link"; label: string; href: string }
  | { kind: "note"; text: string }
  | null;

function ctaFor(
  status: TaskStatus,
  role: ViewerRole,
  taskId: string,
  totalPrice?: number,
  hasProofRequirement?: boolean,
): Cta {
  const priceSuffix = totalPrice ? ` · ${formatNaira(totalPrice)}` : "";
  switch (status) {
    case "open":
      if (role === "poster") {
        return { kind: "note", text: "Waiting for a runner to claim this errand." };
      }
      return {
        kind: "action",
        label: `Claim this run${priceSuffix}`,
        pendingLabel: "Claiming…",
        nextStatus: "claimed",
        becomesDoer: true,
        run: claimTaskAction,
      };
    case "claimed":
      if (role === "doer") {
        return {
          kind: "action",
          label: "Start errand now",
          pendingLabel: "Starting…",
          nextStatus: "in_progress",
          run: startTaskAction,
        };
      }
      return {
        kind: "note",
        text: "A runner has claimed this and will start shortly.",
      };
    case "in_progress":
      if (role === "doer") {
        if (hasProofRequirement) {
          return {
            kind: "link",
            label: "Upload proof to complete",
            href: `/tasks/${taskId}/proof`,
          };
        }
        return {
          kind: "action",
          label: "Mark as completed",
          pendingLabel: "Completing…",
          nextStatus: "completed",
          run: completeWithoutProofAction,
        };
      }
      return {
        kind: "note",
        text: "Your runner is on the way. You’ll see their proof photo here once submitted.",
      };
    case "completed":
      if (role === "poster") {
        return {
          kind: "action",
          label: "Confirm & complete",
          pendingLabel: "Confirming…",
          nextStatus: "confirmed",
          run: confirmTaskAction,
        };
      }
      return {
        kind: "note",
        text: "Proof submitted. Waiting for the poster to confirm completion.",
      };
    case "confirmed":
      return { kind: "note", text: "Completed and confirmed." };
    default:
      return null;
  }
}

const PRIMARY_CLASS =
  "flex h-[52px] w-full cursor-pointer items-center justify-center rounded-2xl bg-runna-blue px-6 font-sans text-[15.5px] font-bold text-white shadow-runna-button transition hover:bg-runna-blue-dark active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue";

export function TaskActions({
  taskId,
  status,
  role,
  totalPrice,
  hasProofRequirement = true,
}: {
  taskId: string;
  status: TaskStatus;
  role: ViewerRole;
  totalPrice?: number;
  hasProofRequirement?: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic({ status, role });
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const cta = ctaFor(
    optimistic.status,
    optimistic.role,
    taskId,
    totalPrice,
    hasProofRequirement,
  );

  function submit(next: Extract<Cta, { kind: "action" }>) {
    setError(null);
    startTransition(async () => {
      setOptimistic({
        status: next.nextStatus,
        role: next.becomesDoer ? "doer" : optimistic.role,
      });
      const result = await next.run(taskId);
      if (!result.ok) setError(result.message);
    });
  }

  return (
    <div className="flex flex-col gap-2.5">
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-runna-danger/30 bg-runna-danger/5 px-4 py-2.5 text-sm text-runna-danger"
        >
          {error}
        </p>
      ) : null}

      {cta?.kind === "action" ? (
        <button
          type="button"
          onClick={() => submit(cta)}
          disabled={pending}
          className={PRIMARY_CLASS}
        >
          {pending ? cta.pendingLabel : cta.label}
        </button>
      ) : null}

      {cta?.kind === "link" ? (
        <Link href={cta.href} className={PRIMARY_CLASS}>
          {cta.label}
        </Link>
      ) : null}

      {cta?.kind === "note" ? (
        <p className="rounded-2xl bg-runna-paper px-4 py-3 text-center text-sm font-medium text-runna-slate">
          {cta.text}
        </p>
      ) : null}
    </div>
  );
}
