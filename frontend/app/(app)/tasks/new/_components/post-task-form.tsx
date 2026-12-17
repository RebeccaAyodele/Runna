"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createTaskAction } from "@/app/(app)/actions";
import {
  inputClassName,
  labelClassName,
  TextAreaField,
  TextField,
} from "@/components/field";
import { ArrowLeftIcon } from "@/components/icons";
import { formatNaira } from "@/lib/format";
import { emptyFormState } from "@/lib/validation";

const QUICK_FEES = [
  { value: "500", label: "₦500" },
  { value: "1000", label: "₦1k" },
  { value: "1500", label: "₦1.5k" },
  { value: "2000", label: "₦2k" },
];

const PROOF_PRESETS = ["Receipt photo", "Stamped slip", "Drop-off photo"];

export function PostTaskForm() {
  const [state, formAction, pending] = useActionState(
    createTaskAction,
    emptyFormState,
  );
  const [wantsDeadline, setWantsDeadline] = useState(false);
  const [fee, setFee] = useState(state.values.taskPrice || "1500");
  const [proof, setProof] = useState(
    state.values.proofRequirement || "Drop-off photo",
  );

  const numericFee = Number(fee.replace(/[^\d]/g, "")) || 0;

  return (
    <form
      action={formAction}
      className="mx-auto flex min-h-svh w-full max-w-[480px] flex-col bg-white md:my-6 md:min-h-0 md:max-w-2xl md:overflow-hidden md:rounded-[28px] md:shadow-runna-card"
    >
      {/* Cerulean Sky Reward Header */}
      <header className="bg-runna-blue px-5 pt-5 pb-9 text-white md:px-7">
        <div className="flex items-center justify-between">
          <Link
            href="/explore"
            aria-label="Cancel and go back"
            className="flex size-10 items-center justify-center rounded-full bg-white/16 text-white transition hover:bg-white/24"
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
          <span className="text-[15.5px] font-bold">Post an errand</span>
          <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
            OAU
          </span>
        </div>

        <div className="mt-3.5 flex gap-1.5">
          <span className="h-1 flex-1 rounded-full bg-runna-yellow" />
          <span className="h-1 flex-1 rounded-full bg-runna-aqua" />
          <span className="h-1 flex-1 rounded-full bg-white/30" />
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-white/80">Errand reward</p>
            <p className="font-heading text-4xl font-extrabold tracking-tight tabular-nums">
              {formatNaira(numericFee)}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_FEES.map((q) => {
              const active = fee === q.value;
              return (
                <button
                  key={q.value}
                  type="button"
                  onClick={() => setFee(q.value)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold text-white transition ${
                    active ? "bg-runna-coral" : "bg-white/18 hover:bg-white/26"
                  }`}
                >
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Rising Pure White Form Sheet */}
      <main className="-mt-5 flex flex-1 flex-col gap-5 rounded-t-[28px] bg-white px-5 pt-6 pb-28 md:px-7 md:pb-8">
        {state.message ? (
          <p
            role="alert"
            className="rounded-xl border border-runna-danger/30 bg-runna-danger/5 px-4 py-3 text-sm text-runna-danger"
          >
            {state.message}
          </p>
        ) : null}

        <TextField
          id="title"
          name="title"
          label="What do you need done?"
          placeholder="e.g. Print & submit CSC 302 lab report"
          defaultValue={state.values.title}
          error={state.fieldErrors.title}
          maxLength={100}
        />

        <TextAreaField
          id="description"
          name="description"
          label="Instructions for the runner"
          placeholder="Pickup spot, drop-off room, and any helpful details."
          defaultValue={state.values.description}
          error={state.fieldErrors.description}
          rows={3}
          maxLength={1000}
        />

        <TextField
          id="locationName"
          name="locationName"
          label="Campus route"
          placeholder="e.g. Main Gate → Moremi Hall Block B"
          defaultValue={state.values.locationName}
          error={state.fieldErrors.locationName}
          maxLength={100}
        />

        <div className="flex flex-col gap-2">
          <label htmlFor="proofRequirement" className={labelClassName}>
            What counts as proof?
          </label>
          <input
            id="proofRequirement"
            name="proofRequirement"
            type="text"
            value={proof}
            onChange={(e) => setProof(e.target.value)}
            maxLength={200}
            required
            placeholder="e.g. Photo at drop-off with porter"
            className={inputClassName}
          />
          {state.fieldErrors.proofRequirement ? (
            <p className="text-sm text-runna-danger">
              {state.fieldErrors.proofRequirement}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-0.5">
            {PROOF_PRESETS.map((preset) => {
              const selected = proof.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setProof(preset)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                    selected
                      ? "border-runna-blue bg-runna-blue-mist text-runna-blue"
                      : "border-[#D5E4F0] bg-white text-runna-slate hover:border-runna-blue/40"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="taskPrice" className={labelClassName}>
            Custom reward (₦)
          </label>
          <input
            id="taskPrice"
            name="taskPrice"
            type="text"
            inputMode="numeric"
            value={fee}
            onChange={(e) => setFee(e.target.value.replace(/[^\d]/g, ""))}
            required
            placeholder="1500"
            className={inputClassName}
          />
          {state.fieldErrors.taskPrice ? (
            <p className="text-sm text-runna-danger">
              {state.fieldErrors.taskPrice}
            </p>
          ) : (
            <p className="text-xs text-runna-muted">
              Whole Naira amount between ₦100 and ₦100,000
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-runna-outline bg-runna-paper p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="flex flex-col">
              <span className={labelClassName}>Set a deadline (optional)</span>
              <span className="text-xs text-runna-muted">
                Let runners know how urgent this errand is.
              </span>
            </span>
            <label className="relative inline-flex shrink-0 cursor-pointer items-center">
              <input
                type="checkbox"
                name="hasDeadline"
                checked={wantsDeadline}
                onChange={(event) => setWantsDeadline(event.target.checked)}
                className="peer sr-only"
              />
              <span className="sr-only">Set a deadline</span>
              <span
                aria-hidden="true"
                className="h-6 w-11 rounded-full bg-runna-outline-strong/60 transition-colors peer-checked:bg-runna-blue"
              />
              <span
                aria-hidden="true"
                className="absolute left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5"
              />
            </label>
          </div>

          {wantsDeadline ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="deadlineAt" className={labelClassName}>
                Needed by
              </label>
              <input
                id="deadlineAt"
                name="deadlineAt"
                type="datetime-local"
                defaultValue={state.values.deadlineAt}
                required
                className={inputClassName}
              />
              {state.fieldErrors.deadlineAt ? (
                <p className="text-sm text-runna-danger">
                  {state.fieldErrors.deadlineAt}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </main>

      {/* Sticky Submit Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-runna-outline bg-white px-5 py-3 md:static md:max-w-none md:px-7 md:py-4">
        <button
          type="submit"
          disabled={pending}
          className="flex h-[52px] w-full cursor-pointer items-center justify-center rounded-2xl bg-runna-blue px-6 font-sans text-[15.5px] font-bold text-white shadow-runna-button transition hover:bg-runna-blue-dark active:scale-[0.98] disabled:opacity-60"
        >
          {pending
            ? "Posting…"
            : `Post errand · ${formatNaira(numericFee)}`}
        </button>
      </div>
    </form>
  );
}
