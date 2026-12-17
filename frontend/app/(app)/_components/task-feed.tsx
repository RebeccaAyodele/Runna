"use client";

import { useEffect, useRef, useState } from "react";
import { loadMoreTasksAction } from "@/app/(app)/actions";
import { StarIcon } from "@/components/icons";
import type { Task } from "@/lib/api";
import { isTaskUrgent, TaskCard, TaskCardSkeleton } from "./task-card";

type FeedFilter = "all" | "top_pay" | "urgent" | "quick";

const FILTERS: { key: FeedFilter; label: string; isStar?: boolean }[] = [
  { key: "all", label: "All open" },
  { key: "top_pay", label: "Top Pay", isStar: true },
  { key: "urgent", label: "Urgent" },
  { key: "quick", label: "Quick" },
];

type TaskFeedProps = {
  initialTasks: Task[];
  initialCursor: string | null;
  search: string;
};

export function TaskFeed({
  initialTasks,
  initialCursor,
  search,
}: TaskFeedProps) {
  const [appended, setAppended] = useState<Task[]>([]);
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FeedFilter>("all");

  const [seed, setSeed] = useState(initialTasks);
  if (seed !== initialTasks) {
    setSeed(initialTasks);
    setAppended([]);
    setCursor(initialCursor);
    setError(null);
  }

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  async function loadMore() {
    if (loadingRef.current || cursor === null) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const page = await loadMoreTasksAction(cursor, search);
      setAppended((current) => [...current, ...page.tasks]);
      setCursor(page.nextCursor);
    } catch {
      setError("Couldn't load more errands. Tap to try again.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || cursor === null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { rootMargin: "400px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cursor, search]);

  const seen = new Set<string>();
  const allTasks = [...seed, ...appended].filter((task) => {
    if (seen.has(task.id)) return false;
    seen.add(task.id);
    return true;
  });

  const tasks = allTasks.filter((t) => {
    if (filter === "top_pay") return t.totalPrice >= 1500;
    if (filter === "urgent") return isTaskUrgent(t.deadlineAt);
    if (filter === "quick") return t.totalPrice < 1000;
    return true;
  });

  return (
    <>
      {/* Filter Chips */}
      <div className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {FILTERS.map((f) => {
          const selected = filter === f.key;
          const isYellowActive = selected && f.isStar;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                isYellowActive
                  ? "border-runna-yellow bg-runna-yellow-soft text-runna-yellow-text"
                  : selected
                    ? "border-runna-blue bg-runna-blue text-white"
                    : "border-[#D5E4F0] bg-white text-runna-slate hover:border-runna-blue/40"
              }`}
            >
              {f.isStar ? (
                <StarIcon className="size-3.5 text-amber-500" filled />
              ) : null}
              {f.label}
            </button>
          );
        })}
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-[20px] border border-runna-outline bg-white p-8 text-center">
          <p className="font-heading text-lg font-bold text-runna-ink">
            No errands match this filter
          </p>
          <p className="mt-1 text-sm text-runna-muted">
            Switch back to All open to see every available campus errand.
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="mt-4 rounded-2xl bg-runna-blue px-5 py-2.5 text-sm font-bold text-white"
          >
            Show all open
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} />
            </li>
          ))}
        </ul>
      )}

      {loading ? (
        <div className="mt-3 flex flex-col gap-3">
          <TaskCardSkeleton />
          <TaskCardSkeleton />
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-4 text-center text-sm text-runna-danger">
          {error}
        </p>
      ) : null}

      {cursor !== null ? (
        <div ref={sentinelRef} className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => {
              void loadMore();
            }}
            disabled={loading}
            className="rounded-full border border-runna-outline bg-white px-6 py-2.5 text-sm font-semibold text-runna-blue transition-colors hover:bg-runna-blue-mist disabled:opacity-60"
          >
            {loading ? "Loading…" : "Load more errands"}
          </button>
        </div>
      ) : null}

      {cursor === null && tasks.length > 0 ? (
        <p className="mt-6 text-center text-sm text-runna-muted">
          That&rsquo;s everything open on campus right now.
        </p>
      ) : null}
    </>
  );
}
