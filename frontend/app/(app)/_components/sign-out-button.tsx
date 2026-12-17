"use client";

import { useFormStatus } from "react-dom";
import { signOutAction } from "@/app/(app)/actions";

function SubmitRow() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full cursor-pointer items-center justify-between rounded-[18px] border border-runna-outline bg-white px-4 py-3.5 text-left transition-colors hover:bg-red-50/50 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-danger"
    >
      <span className="text-[14.5px] font-bold text-runna-danger">
        {pending ? "Signing out…" : "Sign out"}
      </span>
      <span className="text-[13px] text-runna-muted">Clears local cache</span>
    </button>
  );
}

export function SignOutButton() {
  return (
    <form
      action={signOutAction}
      onSubmit={() => {
        if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
          navigator.serviceWorker.controller?.postMessage("runna:clear-caches");
        }
      }}
    >
      <SubmitRow />
    </form>
  );
}
