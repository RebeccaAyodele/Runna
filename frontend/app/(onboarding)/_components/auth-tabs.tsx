"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  ["/sign-in", "Sign in"],
  ["/sign-up", "Sign up"],
] as const;

export function AuthTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Account access"
      className="flex gap-1 rounded-full bg-runna-blue-mist p-1"
    >
      {tabs.map(([href, label]) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex-1 rounded-full py-2 text-center text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue ${
              active
                ? "bg-runna-blue text-white shadow-sm"
                : "text-runna-slate hover:text-runna-ink"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
