import { RouteMotif } from "./route-motif";

export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-runna-blue/10 bg-white p-6 shadow-runna-card sm:p-8">
      <RouteMotif className="pointer-events-none absolute -bottom-8 -right-8 size-32 text-runna-aqua opacity-15" />
      <div className="relative">{children}</div>
    </div>
  );
}
