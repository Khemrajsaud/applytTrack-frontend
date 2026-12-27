import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/companies(.*)",
  "/applications(.*)",
  "/interviews(.*)",
  "/follow-ups(.*)",
  "/reminders(.*)",
  "/profile(.*)",
  "/settings(.*)",
]);

const isAuthRoute = createRouteMatcher(["/login", "/register", "/forgot-password", "/reset-password", "/verify-email"]);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  // Backend password-auth sets HttpOnly refresh cookie on /api/v1/auth (not sent to page routes),
  // but also sets a readable CSRF cookie on path=/ which is sent on page requests.
  const hasBackendSession =
    req.cookies.has("applytrack_csrf") || req.cookies.has("applytrack_has_session");
  const isSignedIn = Boolean(userId) || hasBackendSession;

  if (!isSignedIn && isProtectedRoute(req)) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Don't bounce password-session users away from /login aggressively unless Clerk is signed in;
  // the client will redirect after session restore when appropriate.
  if (userId && isAuthRoute(req)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
