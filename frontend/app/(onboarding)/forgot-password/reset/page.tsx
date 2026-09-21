import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LockIcon } from "@/components/icons";
import { validateSchoolEmail } from "@/lib/validation";
import { AuthCard } from "../../_components/auth-card";
import { ResetPasswordForm } from "../../_components/reset-password-form";

export const metadata: Metadata = {
  title: "Set a new password",
  description: "Enter your verification code and choose a new password for your Runna account.",
};

type Props = {
  searchParams: Promise<{ email?: string }>;
};

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { email } = await searchParams;
  const schoolEmail = (typeof email === "string" ? email : "").trim().toLowerCase();

  // If there's no valid email, take them back to request a reset
  if (validateSchoolEmail(schoolEmail) !== null) {
    redirect("/forgot-password");
  }

  return (
    <AuthCard>
      <div className="flex flex-col items-center text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-runna-blue-soft text-runna-blue">
          <LockIcon className="size-9" />
        </span>
        <h1 className="mt-6 font-heading text-[32px] font-bold leading-[38px] tracking-[-0.02em]">
          Set a new password
        </h1>
        <p className="mt-2 text-sm leading-6 text-runna-muted">
          We sent a 6-digit verification code to{" "}
          <span className="font-semibold text-runna-ink">{schoolEmail}</span>. Enter the code and set your new password.
        </p>
      </div>
      <ResetPasswordForm schoolEmail={schoolEmail} />
    </AuthCard>
  );
}
