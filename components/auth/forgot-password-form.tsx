"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { authApi } from "@/lib/auth/auth-api";
import { ApiError } from "@/lib/api/api-error";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim() });
      setSent(true);
      toast.add({ title: "Check your email", description: res.message, type: "success" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to send reset code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-[0_20px_55px_-30px_rgba(30,64,175,0.3)] sm:px-7 sm:py-7">
      <div className="mb-5 text-center">
        <h1 className="text-base font-semibold text-slate-900">Forgot password</h1>
        <p className="mt-1 text-xs text-slate-500">
          Enter your email and we&apos;ll send a 6-digit reset code.
        </p>
      </div>

      <form className="space-y-3" onSubmit={onSubmit}>
        <div className="relative">
          <label htmlFor="forgot-email" className="sr-only">Email address</label>
          <Mail aria-hidden="true" size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="forgot-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
            {error}
          </p>
        )}

        {sent && (
          <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-700">
            If an account exists, a password reset code has been sent. Check your inbox.
          </p>
        )}

        <Button type="submit" disabled={isSubmitting} className="h-10 w-full rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed">
          {isSubmitting ? (<><Spinner />Sending...</>) : (<>Send reset code<ArrowRight aria-hidden="true" size={14} /></>)}
        </Button>
      </form>

      <div className="mt-4 flex items-center justify-between text-[11px]">
        <Link href="/login" className="font-medium text-slate-600 hover:text-slate-900">Back to sign in</Link>
        <Link href={`/reset-password${email ? `?email=${encodeURIComponent(email.trim())}` : ""}`} className="font-medium text-blue-600 hover:text-blue-700">
          I have a code
        </Link>
      </div>
    </div>
  );
}
