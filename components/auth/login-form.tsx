"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, Mail } from "lucide-react";
import { useSignIn } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/password-input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { getClerkErrorMessage } from "@/components/auth/clerk-error";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api/api-error";

export function LoginForm() {
  const router = useRouter();
  const { signIn } = useSignIn();
  const { signInWithPassword, isRestoring } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isGoogleLoading) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      // Password auth goes through ApplyTrack backend (per auth guide).
      await signInWithPassword({
        email: email.trim(),
        password,
      });

      // Mark a lightweight client-side session hint for middleware/UX (not an auth credential).
      if (typeof document !== "undefined") {
        document.cookie = "applytrack_has_session=1; path=/; samesite=lax";
      }

      toast.add({
        title: "Signed in",
        description: "You have successfully signed in to ApplyTrack.",
        type: "success",
      });
      router.replace("/dashboard");
    } catch (loginError) {
      if (loginError instanceof ApiError) {
        setError(loginError.message || "Unable to sign in.");
      } else {
        setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    if (isSubmitting || isGoogleLoading) {
      return;
    }

    setError(null);
    setIsGoogleLoading(true);

    try {
      const { error: ssoError } = await signIn.sso({
        strategy: "oauth_google",
        redirectUrl: "/dashboard",
        redirectCallbackUrl: "/sso-callback",
      });

      if (ssoError) {
        setError(
          getClerkErrorMessage(ssoError, "Unable to sign in with Google."),
        );
        setIsGoogleLoading(false);
      }
    } catch (googleError) {
      setError(
        getClerkErrorMessage(googleError, "Unable to sign in with Google."),
      );
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="w-full rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-[0_20px_55px_-30px_rgba(30,64,175,0.3)] sm:px-7 sm:py-7">
      <div className="mb-5 text-center">
        <span className="mx-auto flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/20">
          <BriefcaseBusiness
            aria-hidden="true"
            size={18}
            strokeWidth={2}
          />
        </span>
        <p className="mt-1.5 text-sm font-bold tracking-tight text-slate-900">
          ApplyTrack
        </p>
        <h1
          id="login-title"
          className="mt-1 text-xs font-medium text-slate-500"
        >
          Welcome back
        </h1>
      </div>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <div className="relative">
          <label htmlFor="email" className="sr-only">
            Email address
          </label>
          <Mail
            aria-hidden="true"
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email address"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
          />
        </div>

        <div>
          <label htmlFor="password" className="sr-only">
            Password
          </label>
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            required
          />
        </div>

        <div className="flex items-center justify-between gap-2 py-0.5 text-[10px]">
          <label className="flex cursor-pointer items-center gap-1.5 text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-3.5 rounded border-slate-300 accent-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="rounded font-medium text-blue-600 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Forgot password?
          </Link>
        </div>

        {error && (
          <p
            role="alert"
            aria-live="polite"
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700"
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || isGoogleLoading || isRestoring}
          className="h-10 w-full rounded-lg bg-blue-600 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Spinner />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight aria-hidden="true" size={14} />
            </>
          )}
        </Button>

        <div className="flex items-center gap-2 pt-0.5">
          <span className="h-px flex-1 bg-slate-100" />
          <span className="text-[9px] text-slate-400">Or continue with</span>
          <span className="h-px flex-1 bg-slate-100" />
        </div>

        <button
          type="button"
          onClick={() => void handleGoogleSignIn()}
          disabled={isGoogleLoading || isSubmitting || isRestoring}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-600 transition hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isGoogleLoading ? (
            <Spinner className="size-4" />
          ) : (
            <span
              aria-hidden="true"
              className="bg-[conic-gradient(from_-45deg,#4285f4_0deg_90deg,#34a853_90deg_180deg,#fbbc05_180deg_270deg,#ea4335_270deg_360deg)] bg-clip-text text-sm font-bold text-transparent"
            >
              G
            </span>
          )}
          {isGoogleLoading
            ? "Redirecting to Google..."
            : "Continue with Google"}
        </button>
      </form>

    </div>
  );
}
