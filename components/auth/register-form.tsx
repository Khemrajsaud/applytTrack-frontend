"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  KeyRound,
  Mail,
  UserRound,
} from "lucide-react";
import { useSignUp } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/password-input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { getClerkErrorMessage } from "@/components/auth/clerk-error";
import { authApi } from "@/lib/auth/auth-api";
import { ApiError } from "@/lib/api/api-error";

const inputClassName =
  "h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

export function RegisterForm() {
  const router = useRouter();
  const { signUp } = useSignUp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFormDisabled = isSubmitting || isGoogleLoading || isResending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isGoogleLoading) return;

    setError(null);
    setIsSubmitting(true);

    try {
      if (pendingVerification) {
        // Backend email verification (OTP) per auth guide.
        await authApi.verifyEmail({ email: email.trim(), otp: verificationCode.trim() });
        toast.add({
          title: "Email verified",
          description: "Your account is ready. Please sign in.",
          type: "success",
        });
        router.replace(`/login?email=${encodeURIComponent(email.trim())}`);
        return;
      }

      // Backend password signup per auth guide.
      const res = await authApi.signup({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setPendingVerification(true);
      toast.add({
        title: "Account created",
        description: res.message || "Check your email for a verification code.",
        type: "success",
      });
    } catch (signUpError) {
      setError(signUpError instanceof ApiError ? signUpError.message : "Unable to create account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendCode() {
    if (isResending || !email.trim()) return;
    setError(null);
    setIsResending(true);
    try {
      const res = await authApi.resendOtp({ email: email.trim() });
      toast.add({ title: "Code sent", description: res.message, type: "info" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to resend code.");
    } finally {
      setIsResending(false);
    }
  }

  async function handleGoogleSignUp() {
    if (isSubmitting || isGoogleLoading) {
      return;
    }

    setError(null);
    setIsGoogleLoading(true);

    try {
      // Keep Clerk Google OAuth working.
      const { error: ssoError } = await signUp.sso({
        strategy: "oauth_google",
        redirectUrl: "/dashboard",
        redirectCallbackUrl: "/sso-callback",
      });

      if (ssoError) {
        setError(getClerkErrorMessage(ssoError, "Unable to sign up with Google."));
        setIsGoogleLoading(false);
      }
    } catch (googleError) {
      setError(getClerkErrorMessage(googleError, "Unable to sign up with Google."));
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="w-full rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-[0_20px_55px_-30px_rgba(30,64,175,0.3)] sm:px-7 sm:py-7">
      <div className="mb-5 text-center">
        <span className="mx-auto flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/20">
          <BriefcaseBusiness aria-hidden="true" size={18} strokeWidth={2} />
        </span>
        <p className="mt-1.5 text-sm font-bold tracking-tight text-slate-900">ApplyTrack</p>
        <h1 id="register-title" className="mt-1 text-xs font-medium text-slate-500">
          {pendingVerification ? "Verify your email" : "Create your account"}
        </h1>
      </div>

      {pendingVerification ? (
        <form className="space-y-3" onSubmit={handleSubmit}>
          <p className="text-center text-[11px] text-slate-500">
            We sent a 6-digit verification code to {email.trim()}.
          </p>
          <div className="relative">
            <label htmlFor="verification-code" className="sr-only">Verification code</label>
            <KeyRound aria-hidden="true" size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="verification-code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={verificationCode}
              onChange={(event) => setVerificationCode(event.target.value)}
              placeholder="Verification code"
              className={inputClassName}
            />
          </div>

          {error && (
            <p role="alert" aria-live="polite" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" disabled={isFormDisabled} className="h-10 w-full rounded-lg bg-blue-600 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed">
            {isSubmitting ? (<><Spinner />Verifying...</>) : (<>Verify email<ArrowRight aria-hidden="true" size={14} /></>)}
          </Button>

          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => { setPendingVerification(false); setVerificationCode(""); setError(null); }} disabled={isSubmitting}
              className="text-[11px] font-medium text-slate-500 transition hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-60">
              Use a different email
            </button>
            <button type="button" onClick={() => void handleResendCode()} disabled={isFormDisabled}
              className="text-[11px] font-medium text-blue-600 transition hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
              {isResending ? "Resending..." : "Resend code"}
            </button>
          </div>
        </form>
      ) : (
        <form className="space-y-3" onSubmit={handleSubmit}>
          <div className="relative">
            <label htmlFor="name" className="sr-only">Full name</label>
            <UserRound aria-hidden="true" size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input id="name" name="name" type="text" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className={inputClassName} />
          </div>

          <div className="relative">
            <label htmlFor="email" className="sr-only">Email address</label>
            <Mail aria-hidden="true" size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className={inputClassName} />
          </div>

          <div>
            <label htmlFor="password" className="sr-only">Password</label>
            <PasswordInput id="password" value={password} onChange={setPassword} required autoComplete="new-password" />
          </div>
          <p className="text-[10px] leading-relaxed text-slate-500">Use 12-128 chars with uppercase, lowercase, number, and special character.</p>

          <div id="clerk-captcha" />

          {error && (
            <p role="alert" aria-live="polite" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" disabled={isFormDisabled} className="h-10 w-full rounded-lg bg-blue-600 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed">
            {isSubmitting ? (<><Spinner />Creating account...</>) : (<>Sign Up<ArrowRight aria-hidden="true" size={14} /></>)}
          </Button>

          <div className="flex items-center gap-2 pt-0.5">
            <span className="h-px flex-1 bg-slate-100" />
            <span className="text-[9px] text-slate-400">Or continue with</span>
            <span className="h-px flex-1 bg-slate-100" />
          </div>

          <button type="button" onClick={() => void handleGoogleSignUp()} disabled={isFormDisabled}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-600 transition hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-70">
            {isGoogleLoading ? <Spinner className="size-4" /> : <span aria-hidden="true" className="bg-[conic-gradient(from_-45deg,#4285f4_0deg_90deg,#34a853_90deg_180deg,#fbbc05_180deg_270deg,#ea4335_270deg_360deg)] bg-clip-text text-sm font-bold text-transparent">G</span>}
            {isGoogleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </button>
        </form>
      )}
    </div>
  );
}
