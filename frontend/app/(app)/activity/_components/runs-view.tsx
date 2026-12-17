"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LocationIcon } from "@/components/icons";
import type { Task } from "@/lib/api";
import { formatNaira, formatRelativeTime } from "@/lib/format";
import { statusMeta } from "@/lib/task-status";

type RunTab = "running" | "posted";

export function RunsView({
  posted,
  completed,
}: {
  posted: Task[];
  completed: Task[];
}) {
  const [tab, setTab] = useState<RunTab>("running");

  const { attention, history } = useMemo(() => {
    const list = tab === "running" ? completed : posted;
    const att: Task[] = [];
    const rest: Task[] = [];

    for (const t of list) {
      const needsRunner =
        tab === "running" &&
        (t.status === "claimed" || t.status === "in_progress");
      const needsPoster = tab === "posted" && t.status === "completed";
      if (needsRunner || needsPoster) att.push(t);
      else rest.push(t);
    }
    return { attention: att, history: rest };
  }, [tab, posted, completed]);

  const total = attention.length + history.length;

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col pb-24 md:max-w-3xl md:pb-12">
      {/* Curved Cerulean Sky Header */}
      <header className="rounded-b-[28px] bg-runna-blue px-5 pt-6 pb-6 text-white md:mt-6 md:rounded-[28px] md:px-8">
        <h1 className="font-heading text-[26px] font-extrabold tracking-tight">
          My Runs
        </h1>

        <div className="mt-3.5 flex rounded-full bg-white/16 p-1">
          <button
            type="button"
            onClick={() => setTab("running")}
            className={`h-9 flex-1 cursor-pointer rounded-full text-[13px] font-bold transition ${
              tab === "running"
                ? "bg-white text-runna-blue"
                : "text-white hover:bg-white/10"
            }`}
          >
            Claimed & Active
          </button>
          <button
            type="button"
            onClick={() => setTab("posted")}
            className={`h-9 flex-1 cursor-pointer rounded-full text-[13px] font-bold transition ${
              tab === "posted"
                ? "bg-white text-runna-blue"
                : "text-white hover:bg-white/10"
            }`}
          >
            Posted by me
          </button>
        </div>
      </header>

      <main className="flex-1 px-5 pt-5 md:px-4">
        {total === 0 ? (
          <div className="mt-6 rounded-[24px] border border-runna-outline bg-white p-8 text-center">
            <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-runna-yellow-soft text-runna-yellow-text">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="4" y="3" width="16" height="18" rx="3" />
                <path d="M8 9h8M8 13h8M8 17h5" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="font-heading text-lg font-bold text-runna-ink">
              {tab === "running"
                ? "No active runs yet"
                : "You haven’t posted any errands"}
            </h2>
            <p className="mt-1 text-sm text-runna-muted">
              {tab === "running"
                ? "Claim an errand on Explore to start earning on campus."
                : "Post an errand whenever you need a hand across OAU."}
            </p>
            <Link
              href={tab === "running" ? "/explore" : "/tasks/new"}
              className="mt-4 inline-flex h-11 items-center justify-center rounded-2xl bg-runna-blue px-5 text-sm font-bold text-white shadow-runna-button"
            >
              {tab === "running" ? "Browse errands" : "Post an errand"}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {attention.length > 0 ? (
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <h2 className="text-[15.5px] font-bold text-runna-ink">
                    Needs your action
                  </h2>
                  <span className="rounded-full bg-runna-yellow-soft px-2.5 py-0.5 text-[11px] font-bold text-runna-yellow-text">
                    {attention.length} active
                  </span>
                </div>

                {attention.map((t) => {
                  const actionLabel =
                    tab === "posted"
                      ? "Review & confirm completion"
                      : t.status === "claimed"
                        ? "Start errand now"
                        : t.proofRequirement.trim().length > 0
                          ? "Upload proof to complete"
                          : "Mark as completed";
                  const href =
                    tab === "running" &&
                    t.status === "in_progress" &&
                    t.proofRequirement.trim().length > 0
                      ? `/tasks/${t.id}/proof`
                      : `/tasks/${t.id}`;

                  return (
                    <div
                      key={t.id}
                      className="rounded-[20px] border border-runna-blue/10 bg-white p-4 shadow-runna-card-soft"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <svg
                          aria-hidden="true"
                          width="124"
                          height="12"
                          viewBox="0 0 124 12"
                        >
                          <circle cx="6" cy="6" r="4" fill="#FFC107" />
                          <line
                            x1="15"
                            y1="6"
                            x2="109"
                            y2="6"
                            stroke="#38BDF8"
                            strokeWidth="2"
                            className="route-dash-flow"
                          />
                          <circle cx="118" cy="6" r="4" fill="#0284C7" />
                        </svg>
                        <span className="rounded-full bg-runna-coral-soft px-2.5 py-1 text-[11.5px] font-bold text-runna-coral-text">
                          {statusMeta(t.status).label}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-start justify-between gap-2">
                        <Link
                          href={`/tasks/${t.id}`}
                          className="text-[15.5px] font-bold text-runna-ink hover:underline"
                        >
                          {t.title}
                        </Link>
                        <span className="font-heading text-[15.5px] font-extrabold text-runna-ink tabular-nums">
                          {formatNaira(t.totalPrice)}
                        </span>
                      </div>

                      <p className="mt-1 flex items-center gap-1 text-[13px] text-runna-muted">
                        <LocationIcon className="size-3.5 text-runna-blue" />
                        <span className="truncate">{t.locationName ?? "OAU Campus"}</span>
                      </p>

                      <Link
                        href={href}
                        className="mt-3.5 flex h-[46px] w-full items-center justify-center rounded-2xl bg-runna-blue text-[14.5px] font-bold text-white shadow-runna-button transition hover:bg-runna-blue-dark"
                      >
                        {actionLabel}
                      </Link>
                    </div>
                  );
                })}
              </section>
            ) : null}

            {history.length > 0 ? (
              <section className="flex flex-col gap-2.5">
                <h2 className="text-[15.5px] font-bold text-runna-ink">
                  {tab === "running" ? "Past runs" : "Posted history"}
                </h2>

                <div className="overflow-hidden rounded-[18px] border border-runna-outline bg-white">
                  {history.map((t, idx) => {
                    const isDone = t.status === "confirmed";
                    const isBlocked =
                      t.status === "disputed" ||
                      t.status === "expired" ||
                      t.status === "missed_deadline";
                    const isLast = idx === history.length - 1;

                    return (
                      <Link
                        key={t.id}
                        href={`/tasks/${t.id}`}
                        className={`flex items-center gap-3 px-4 py-3.5 transition hover:bg-runna-paper ${
                          !isLast ? "border-b border-runna-outline" : ""
                        }`}
                      >
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
                            isDone
                              ? "bg-runna-success text-white"
                              : isBlocked
                                ? "bg-red-100 text-runna-danger"
                                : "bg-runna-blue-soft text-runna-blue"
                          }`}
                        >
                          {isDone ? (
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                            >
                              <path
                                d="m5 13 4 4L19 7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : (
                            <span
                              className={`size-2 rounded-full ${
                                isBlocked
                                  ? "bg-runna-danger"
                                  : "bg-runna-blue"
                              }`}
                            />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14.5px] font-semibold text-runna-ink">
                            {t.title}
                          </p>
                          <p
                            className={`text-xs ${
                              isBlocked
                                ? "text-runna-danger"
                                : "text-runna-muted"
                            }`}
                          >
                            {statusMeta(t.status).label} ·{" "}
                            {formatRelativeTime(t.createdAt)}
                          </p>
                        </div>

                        <span className="text-sm font-bold text-runna-ink tabular-nums">
                          {formatNaira(t.totalPrice)}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
