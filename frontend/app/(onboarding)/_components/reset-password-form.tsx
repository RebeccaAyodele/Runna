"use client";

import { useActionState } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { emptyFormState } from "@/lib/validation";
import { requestPasswordResetAction, resetPasswordAction } from "../actions";
import { FormAlert } from "./form-alert";
import { OtpField } from "./otp-field";
import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";

function ResendResetCodeForm({ schoolEmail }: { schoolEmail: string }) {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, emptyFormState);

  return <form action={formAction} className="mt-6 flex flex-col items-center gap-2">
    <input type="hidden" name="schoolEmail" value={schoolEmail} />
    <FormAlert message={state.message} />
    <FormAlert message={state.success} tone="success" />
    <p className="text-sm text-runna-muted">
      Didn&apos;t receive the code?{" "}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="rounded-md font-semibold text-runna-blue transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-runna-blue disabled:cursor-not-allowed disabled:opacity-60 disabled:no-underline"
      >{pending ? "Sending…" : "Resend code"}</button>
    </p>
  </form>;
}

export function ResetPasswordForm({ schoolEmail }: { schoolEmail: string }) {
  const [state, formAction] = useActionState(resetPasswordAction, emptyFormState);

  return <>
    <form action={formAction} noValidate className="mt-7 flex flex-col gap-5">
      <FormAlert message={state.message} />
      <FormAlert message={state.success} tone="success" />
      <input type="hidden" name="schoolEmail" value={schoolEmail} />

      <div>
        <label className="mb-2 block text-sm font-semibold text-runna-ink">6-Digit Verification Code</label>
        <OtpField name="code" error={state.fieldErrors.code} />
      </div>

      <PasswordField
        id="reset-password"
        name="password"
        label="New Password"
        autoComplete="new-password"
        error={state.fieldErrors.password}
      />

      <PasswordField
        id="reset-confirm-password"
        name="confirmPassword"
        label="Confirm New Password"
        autoComplete="new-password"
        error={state.fieldErrors.confirmPassword}
      />

      <SubmitButton pendingLabel="Resetting password…" icon={<ArrowRightIcon className="size-5" />}>
        Reset Password & Sign In
      </SubmitButton>
    </form>
    <ResendResetCodeForm schoolEmail={schoolEmail} />
  </>;
}
