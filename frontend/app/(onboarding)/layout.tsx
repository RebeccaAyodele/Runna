import { Brand } from "@/components/brand";
import { BackButton } from "./_components/back-button";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-runna-paper text-runna-ink">
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between gap-3 bg-runna-blue px-4 text-white sm:px-6">
        <div className="[&_a]:text-white [&_a:hover]:bg-white/15">
          <BackButton />
        </div>
        <div className="[&_span]:text-white">
          <Brand />
        </div>
        <span className="rounded-full border border-amber-300/45 bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
          OAU
        </span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-8 sm:py-12">
        {children}
      </main>
    </div>
  );
}
