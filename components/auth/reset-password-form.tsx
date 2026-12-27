"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, KeyRound, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { PasswordInput } from "@/components/auth/password-input";
import { authApi } from "@/lib/auth/auth-api";
import { ApiError } from "@/lib/api/api-error";

export function ResetPasswordForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState(search.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetGrant, setResetGrant] = useState<string | null>(null);
  const [step, setStep] = useState<"verify" | "reset">("verify");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await authApi.verifyResetOtp({ email: email.trim(), otp: otp.trim() });
      setResetGrant(res.resetGrant);
      setStep("reset");
      toast.add({ title: "Code verified", description: "Set your new password.", type: "success" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid or expired code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting || !resetGrant) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await authApi.resetPassword({ resetGrant, newPassword });
      toast.add({ title: "Password reset", description: res.message, type: "success" });
      router.replace("/login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-[0_20px_55px_-30px_rgba(30,64,175,0.3)] sm:px-7 sm:py-7">
      <div className="mb-5 text-center">
        <h1 className="text-base font-semibold text-slate-900">Reset password</h1>
        <p className="mt-1 text-xs text-slate-500">
          {step === "verify" ? "Enter the 6-digit code sent to your email." : "Choose a new strong password."}
        </p>
      </div>

      {step === "verify" ? (
        <form className="space-y-3" onSubmit={handleVerify}>
          <div className="relative">
            <label htmlFor="reset-email" className="sr-only">Email address</label>
            <Mail aria-hidden="true" size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input id="reset-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10" />
          </div>
          <div className="relative">
            <label htmlFor="reset-otp" className="sr-only">Reset code</label>
            <KeyRound aria-hidden="true" size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input id="reset-otp" type="text" inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit code"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10" />
          </div>
          {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">{error}</p>}
          <Button type="submit" disabled={isSubmitting} className="h-10 w-full rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed">
            {isSubmitting ? (<><Spinner />Verifying...</>) : (<>Verify code<ArrowRight aria-hidden="true" size={14} /></>)}
          </Button>
        </form>
      ) : (
        <form className="space-y-3" onSubmit={handleReset}>
          <p className="text-[11px] text-slate-500">Resetting password for <span className="font-medium text-slate-700">{email.trim()}</span></p>
          <div>
            <label htmlFor="new-password" className="sr-only">New password</label>
            <PasswordInput id="new-password" value={newPassword} onChange={setNewPassword} required autoComplete="new-password" />
          </div>
          <p className="text-[10px] leading-relaxed text-slate-500">Must be 12-128 chars and include uppercase, lowercase, number, and special character.</p>
          {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">{error}</p>}
          <Button type="submit" disabled={isSubmitting} className="h-10 w-full rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed">
            {isSubmitting ? (<><Spinner />Resetting...</>) : (<>Reset password<ArrowRight aria-hidden="true" size={14} /></>)}
          </Button>
        </form>
      )}

      <div className="mt-4 flex items-center justify-between text-[11px]">
        <Link href="/login" className="font-medium text-slate-600 hover:text-slate-900">Back to sign in</Link>
        <Link href="/forgot-password" className="font-medium text-blue-600 hover:text-blue-700">Resend code</Link>
      </div>
    </div>
  );
}
