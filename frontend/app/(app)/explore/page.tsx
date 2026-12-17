import Link from "next/link";
import { ExploreIcon, LocationIcon, SearchIcon } from "@/components/icons";
import { getPublicProfile, listTasks } from "@/lib/api";
import { requireUser, withSession } from "@/lib/auth";
import { statusMeta } from "@/lib/task-status";
import { EmptyState } from "../_components/states";
import { TaskFeed } from "../_components/task-feed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Explore · Runna" };

type ExplorePageProps = { searchParams: Promise<{ q?: string }> };

function greetingForNow(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q.trim() : "";

  const [{ token, user }, page] = await Promise.all([
    requireUser(),
    withSession((token) =>
      listTasks(token, { search: search.length > 0 ? search : undefined }),
    ),
  ]);

  const profile = await getPublicProfile(token, user.id);
  const activeRun =
    profile.completed.find(
      (t) => t.status === "claimed" || t.status === "in_progress",
    ) ??
    profile.posted.find(
      (t) =>
        t.status === "claimed" ||
        t.status === "in_progress" ||
        t.status === "completed",
    );

  const firstName = user.fullName.trim().split(/\s+/)[0] || "Runner";
  const isDoer = Boolean(activeRun && activeRun.doer?.id === user.id);
  const activeCta =
    activeRun && isDoer && activeRun.status === "in_progress"
      ? "Upload proof →"
      : activeRun && !isDoer && activeRun.status === "completed"
        ? "Confirm →"
        : "View run →";

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col pb-24 md:max-w-3xl md:pb-12">
      {/* Curved Cerulean Sky Hero Header */}
      <header className="rounded-b-[28px] bg-runna-blue px-5 pt-6 pb-9 text-white md:mt-6 md:rounded-[28px] md:px-8">
        <div className="flex items-center justify-between gap-3">
          <h1 className="truncate font-heading text-[26px] leading-8 font-extrabold tracking-tight">
            {greetingForNow()}, {firstName}
          </h1>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300/45 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200">
            <LocationIcon className="size-3.5" />
            OAU
          </span>
        </div>

        {activeRun ? (
          <Link
            href={
              isDoer &&
              activeRun.status === "in_progress" &&
              activeRun.proofRequirement.trim().length > 0
                ? `/tasks/${activeRun.id}/proof`
                : `/tasks/${activeRun.id}`
            }
            className="mt-3.5 block rounded-[18px] border border-white/20 bg-white/12 p-3.5 transition hover:bg-white/18"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-amber-200 uppercase">
                <svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
                </svg>
                Active run · {statusMeta(activeRun.status).label}
              </span>
              <span className="rounded-full bg-runna-coral px-2.5 py-1 text-xs font-bold text-white">
                {activeCta}
              </span>
            </div>
            <p className="mt-1.5 truncate text-[14.5px] font-semibold text-white">
              {activeRun.locationName || activeRun.title}
            </p>
            <svg
              aria-hidden="true"
              width="100%"
              height="12"
              viewBox="0 0 280 12"
              className="mt-1.5"
            >
              <circle cx="6" cy="6" r="4" fill="#FFC107" />
              <line
                x1="16"
                y1="6"
                x2="264"
                y2="6"
                stroke="#7DD3FC"
                strokeWidth="2"
                className="route-dash-flow"
              />
              <circle
                cx="274"
                cy="6"
                r="4"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </svg>
          </Link>
        ) : (
          <Link
            href="/tasks/new"
            className="mt-3.5 flex items-center justify-between gap-3 rounded-[18px] border border-white/20 bg-white/12 p-3.5 transition hover:bg-white/18"
          >
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-semibold text-white">
                Need something run on campus?
              </p>
              <p className="text-xs text-white/80">
                Post an errand for verified OAU students nearby
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-runna-coral px-3 py-1 text-xs font-bold text-white">
              Post →
            </span>
          </Link>
        )}
      </header>

      {/* Overlapping Pill Search Bar */}
      <form action="/explore" className="-mt-6 mb-4 px-5 md:px-4">
        <label className="flex h-12 items-center gap-2.5 rounded-full bg-white px-4 shadow-runna-nav focus-within:ring-2 focus-within:ring-runna-blue">
          <SearchIcon className="size-[18px] shrink-0 text-runna-muted" />
          <span className="sr-only">Search errands</span>
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder="Search errands, hostels, faculty…"
            className="w-full bg-transparent text-[14.5px] text-runna-ink outline-none placeholder:text-runna-muted"
          />
        </label>
      </form>

      <main className="flex-1 px-5 md:px-4">
        {page.tasks.length === 0 ? (
          <EmptyState
            icon={<ExploreIcon className="size-7 text-runna-yellow-text" />}
            title={
              search.length > 0
                ? "No open errands match"
                : "No open errands right now"
            }
            copy={
              search.length > 0
                ? "Try a shorter search, or clear it to see everything open around OAU."
                : "Nobody on campus has posted an errand right now. Post one and a runner will pick it up."
            }
            action={
              search.length > 0
                ? { label: "Clear search", href: "/explore" }
                : { label: "Post an errand", href: "/tasks/new" }
            }
          />
        ) : (
          <TaskFeed
            initialTasks={page.tasks}
            initialCursor={page.nextCursor}
            search={search}
          />
        )}
      </main>
    </div>
  );
}
