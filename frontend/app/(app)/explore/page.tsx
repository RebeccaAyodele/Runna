import Link from "next/link";
import { ExploreIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { listTasks, getPublicProfile, Task } from "@/lib/api";
import { requireUser, withSession } from "@/lib/auth";
import { AppHeader } from "../_components/app-header";
import { EmptyState } from "../_components/states";
import { TaskFeed } from "../_components/task-feed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nearby tasks · Runna" };

type ExplorePageProps = { searchParams: Promise<{ q?: string }> };

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q.trim() : "";

  const [{ token, user }, page] = await Promise.all([
    requireUser(),
    withSession((token) => listTasks(token, { search: search.length > 0 ? search : undefined })),
  ]);

  const profile = await getPublicProfile(token, user.id);
  const activeRun = profile.completed.find((t) => t.status === "claimed" || t.status === "in_progress")
    ?? profile.posted.find((t) => t.status === "claimed" || t.status === "in_progress" || t.status === "completed");

  return <>
    <AppHeader title="Nearby tasks" user={user} />

    <main className="mx-auto w-full max-w-[480px] flex-1 px-5 pb-8 md:max-w-3xl md:px-8">
      {activeRun ? (
        <div className="mt-4 overflow-hidden rounded-2xl border border-runna-blue/30 bg-gradient-to-r from-runna-blue-mist/80 to-runna-blue-soft/50 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-runna-blue text-white shadow-sm">
                <ExploreIcon className="size-4" filled />
              </span>
              <div className="min-w-0">
                <span className="text-xs font-semibold uppercase tracking-wider text-runna-blue">
                  {activeRun.status === "in_progress" ? "Run in progress" : activeRun.status === "completed" ? "Needs your confirmation" : "Active Run"}
                </span>
                <h3 className="line-clamp-1 font-heading text-base font-bold text-runna-ink">{activeRun.title}</h3>
              </div>
            </div>
            <Link
              href={`/tasks/${activeRun.id}`}
              className="shrink-0 rounded-xl bg-runna-blue px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-runna-blue/90"
            >
              Open Task →
            </Link>
          </div>
        </div>
      ) : null}

      <form action="/explore" className="sticky top-16 z-20 -mx-5 bg-runna-paper/95 px-5 py-4 backdrop-blur-sm md:-mx-8 md:px-8">
        <label className="flex items-center gap-2 rounded-xl border border-runna-outline bg-white px-4 py-3 focus-within:border-runna-blue focus-within:shadow-runna-focus">
          <SearchIcon className="size-5 shrink-0 text-runna-muted" />
          <span className="sr-only">Search tasks</span>
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder="Search tasks near you"
            className="w-full bg-transparent text-base text-runna-ink outline-none placeholder:text-runna-muted"
          />
        </label>
      </form>

      {page.tasks.length === 0 ? <EmptyState
        icon={<ExploreIcon className="size-7" />}
        title={search.length > 0 ? "Nothing matched that" : "No tasks nearby yet"}
        copy={search.length > 0
          ? "Try a shorter search, or clear it to see everything open around you."
          : "Nobody on your campus has posted an errand right now. Post one and a runner will pick it up."}
        action={search.length > 0 ? { label: "Clear search", href: "/explore" } : { label: "Post a task", href: "/tasks/new" }}
      /> : <TaskFeed initialTasks={page.tasks} initialCursor={page.nextCursor} search={search} />}
    </main>

    {/* The desktop rail already carries a Post a task button, so the floating one
        is the phone's version of it rather than a second copy. */}
    <Link
      href="/tasks/new"
      aria-label="Post a task"
      className="fixed bottom-28 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-runna-coral text-white shadow-lg shadow-runna-coral/30 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-coral md:hidden"
    >
      <PlusIcon className="size-7" />
    </Link>
  </>;
}
