import Link from "next/link";
import { Avatar } from "@/components/avatar";
import {
  ChevronRightIcon,
  GraduationCapIcon,
  MailIcon,
  StarIcon,
} from "@/components/icons";
import { getPublicProfile, type TrustTier } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { SignOutButton } from "@/app/(app)/_components/sign-out-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your profile · Runna" };

const TIER_LABELS: Record<TrustTier, string> = {
  new: "New to Runna",
  established: "Established runner",
  trusted: "Trusted runner",
};

export default async function ProfilePage() {
  const { token, user: session } = await requireUser();
  const profile = await getPublicProfile(token, session.id);

  const postedCount = profile.posted.length;
  const runsCount = profile.completed.length;

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col pb-24 md:max-w-3xl md:pb-12">
      {/* Curved Cerulean Sky Student Header */}
      <header className="rounded-b-[28px] bg-runna-blue px-5 pt-6 pb-6 text-white md:mt-6 md:rounded-[28px] md:px-8">
        <div className="flex items-center justify-between">
          <span className="text-[13.5px] font-semibold text-white/85">
            Profile
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-runna-yellow px-2.5 py-1 text-[11.5px] font-bold text-runna-ink">
            <StarIcon className="size-3 text-runna-ink" filled />
            {TIER_LABELS[profile.user.trustTier]}
          </span>
        </div>

        <div className="mt-3.5 flex items-center gap-3.5">
          <div className="relative shrink-0">
            <Avatar
              name={profile.user.fullName}
              src={profile.user.avatarUrl}
              size={60}
            />
            <span className="absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full border-2 border-runna-blue bg-runna-success text-white">
              <svg
                width="11"
                height="11"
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
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-heading text-[21px] font-bold text-white">
              {profile.user.fullName}
            </h1>
            <p className="truncate text-[13px] font-medium text-white/90">
              {session.matricNumber} · Verified OAU student
            </p>
          </div>
        </div>

        <svg
          aria-hidden="true"
          width="100%"
          height="10"
          viewBox="0 0 300 10"
          className="mt-4"
        >
          <line
            x1="0"
            y1="5"
            x2="300"
            y2="5"
            stroke="#FDE68A"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="6 8"
          />
        </svg>
      </header>

      <main className="flex flex-1 flex-col gap-5 px-5 pt-5 md:px-4">
        {/* Inline Hairline Stats */}
        <div className="flex items-center justify-around py-2 text-center">
          <div>
            <p className="font-heading text-[21px] font-bold text-runna-ink tabular-nums">
              {postedCount}
            </p>
            <p className="text-[13px] text-runna-muted">Posted</p>
          </div>
          <span className="h-8 w-px bg-runna-outline" aria-hidden="true" />
          <div>
            <p className="font-heading text-[21px] font-bold text-runna-ink tabular-nums">
              {runsCount}
            </p>
            <p className="text-[13px] text-runna-muted">Runs</p>
          </div>
          <span className="h-8 w-px bg-runna-outline" aria-hidden="true" />
          <div>
            <p className="font-heading text-[21px] font-bold text-runna-blue">
              OAU
            </p>
            <p className="text-[13px] text-runna-muted">Campus</p>
          </div>
        </div>

        {/* Student Account Grouped Card */}
        <section className="flex flex-col gap-2">
          <h2 className="text-[13px] font-semibold text-runna-muted">
            Student account
          </h2>
          <dl className="overflow-hidden rounded-[18px] border border-runna-outline bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-runna-outline px-4 py-3.5">
              <dt className="inline-flex items-center gap-2.5 text-sm font-semibold text-runna-ink">
                <MailIcon className="size-[17px] text-runna-blue" />
                School email
              </dt>
              <dd className="truncate text-[13.5px] text-runna-muted">
                {session.schoolEmail}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <dt className="inline-flex items-center gap-2.5 text-sm font-semibold text-runna-ink">
                <GraduationCapIcon className="size-[17px] text-runna-blue" />
                Matric number
              </dt>
              <dd className="text-[13.5px] text-runna-muted">
                {session.matricNumber}
              </dd>
            </div>
          </dl>
        </section>

        {/* Activity & Support Grouped Card */}
        <section className="flex flex-col gap-2">
          <h2 className="text-[13px] font-semibold text-runna-muted">
            Activity & support
          </h2>
          <div className="overflow-hidden rounded-[18px] border border-runna-outline bg-white">
            <Link
              href="/activity"
              className="flex items-center justify-between border-b border-runna-outline px-4 py-3.5 text-sm font-semibold text-runna-ink transition hover:bg-runna-paper"
            >
              <span>View all posted & claimed runs</span>
              <ChevronRightIcon className="size-4 text-runna-muted" />
            </Link>
            <Link
              href="/explore"
              className="flex items-center justify-between px-4 py-3.5 text-sm font-semibold text-runna-ink transition hover:bg-runna-paper"
            >
              <span>Browse open campus errands</span>
              <ChevronRightIcon className="size-4 text-runna-muted" />
            </Link>
          </div>
        </section>

        {/* Calm Sign Out Row */}
        <SignOutButton />
      </main>
    </div>
  );
}
