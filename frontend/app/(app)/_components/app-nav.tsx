"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AssignmentIcon, ExploreIcon, PersonIcon, PlusIcon } from "@/components/icons";

const NAV_ITEMS = [
  { href: "/explore", label: "Explore", Icon: ExploreIcon },
  { href: "/activity", label: "My Runs", Icon: AssignmentIcon },
  { href: "/profile", label: "Profile", Icon: PersonIcon },
] as const;

function useActiveHref(): string | null {
  const pathname = usePathname();
  const match = NAV_ITEMS.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
  if (match) return match.href;
  if (pathname.startsWith("/tasks")) return "/explore";
  if (pathname.startsWith("/users")) return "/profile";
  return null;
}

export function BottomNav() {
  const activeHref = useActiveHref();
  const pathname = usePathname();

  // Hide the floating tab bar on focused modal/detail flows so sticky bottom CTAs own the thumb zone
  if (pathname.startsWith("/tasks/")) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 mx-auto flex max-w-[480px] items-center gap-2.5 px-4 md:hidden">
      <nav
        aria-label="Main"
        className="pointer-events-auto flex h-[60px] flex-1 items-center justify-between rounded-full border border-runna-blue/10 bg-white p-1.5 shadow-runna-nav"
      >
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = href === activeHref;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue ${
                active
                  ? "bg-runna-blue text-white"
                  : "text-runna-muted hover:text-runna-ink"
              }`}
            >
              <Icon className="size-[19px]" filled={active} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/tasks/new"
        aria-label="Post an errand"
        className="pointer-events-auto flex size-[58px] shrink-0 items-center justify-center rounded-full bg-runna-blue text-white shadow-runna-button transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue"
      >
        <PlusIcon className="size-6" />
      </Link>
    </div>
  );
}

export function SideNav() {
  const activeHref = useActiveHref();

  return (
    <div className="hidden w-64 shrink-0 border-r border-runna-outline bg-white md:block">
      <div className="sticky top-0 flex h-svh flex-col p-5">
        <Link
          href="/explore"
          aria-label="Runna home"
          className="flex items-center justify-between rounded-lg px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue"
        >
          <span className="font-heading text-2xl font-extrabold tracking-tight text-runna-blue">
            Runna
          </span>
          <span className="rounded-full bg-runna-yellow-soft px-2.5 py-0.5 text-[11px] font-bold text-runna-yellow-text">
            OAU
          </span>
        </Link>

        <nav aria-label="Main" className="mt-8 flex flex-col gap-1.5">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = href === activeHref;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue ${
                  active
                    ? "bg-runna-blue text-white"
                    : "text-runna-slate hover:bg-runna-blue-mist hover:text-runna-ink"
                }`}
              >
                <Icon className="size-5" filled={active} />
                {label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/tasks/new"
          className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-runna-blue px-4 py-3.5 font-heading text-base font-bold text-white shadow-runna-button transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue"
        >
          <PlusIcon className="size-5" />
          Post an errand
        </Link>
      </div>
    </div>
  );
}
