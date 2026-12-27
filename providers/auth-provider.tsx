"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth as useClerkAuth, useUser } from "@clerk/nextjs";
import { AUTH_UNAUTHORIZED_EVENT, setAuthRefreshHandler } from "@/lib/api/client";
import { authApi } from "@/lib/auth/auth-api";
import type { AuthMe, SafeUser } from "@/lib/auth/types";
import { ApiError } from "@/lib/api/api-error";

export interface AuthUser {
  id: string;
  email: string | null;
  name: string | null;
  emailVerified?: boolean;
  authMethods?: AuthMe["authMethods"];
  source?: "password" | "clerk";
}

interface AuthContextValue {
  userId: string | null;
  user: AuthUser | null;
  isSignedIn: boolean;
  isRestoring: boolean;
  /** Returns an ApplyTrack access token (password session) or a Clerk token. */
  getAccessToken: () => Promise<string | null>;
  /** Current ApplyTrack access token (only for password sessions). */
  accessToken: string | null;
  /** Sign in with backend password auth. Sets cookies + in-memory access token. */
  signInWithPassword: (input: { email: string; password: string }) => Promise<SafeUser>;
  /** Sign out from backend session (and Clerk if active). */
  signOut: () => Promise<void>;
  /** Manually refresh backend session (cookie mode). */
  refreshSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapBackendUser(user: SafeUser | AuthMe, source: "password" | "clerk"): AuthUser {
  return {
    id: user.id,
    email: user.email ?? null,
    name: user.name ?? null,
    emailVerified: user.emailVerified,
    authMethods: "authMethods" in user ? user.authMethods : undefined,
    source,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    isLoaded: clerkLoaded,
    isSignedIn: clerkSignedIn = false,
    userId: clerkUserId,
    getToken: getClerkToken,
    signOut: clerkSignOut,
  } = useClerkAuth();
  const { user: clerkUser } = useUser();

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [backendUser, setBackendUser] = useState<AuthMe | null>(null);
  const [backendRestoring, setBackendRestoring] = useState(true);

  // Refs to avoid stale closures in event handlers / single-flight refresh.
  const accessTokenRef = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<boolean> | null>(null);
  const signedOutRef = useRef(false);

  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const clearBackendSession = useCallback(() => {
    accessTokenRef.current = null;
    setAccessToken(null);
    setBackendUser(null);
  }, []);

  const applySession = useCallback((session: { accessToken: string; user: SafeUser }) => {
    accessTokenRef.current = session.accessToken;
    setAccessToken(session.accessToken);
    // Store minimal user; /auth/me hydration can fill authMethods.
    setBackendUser((prev) => ({
      ...(prev ?? ({} as AuthMe)),
      ...session.user,
      authMethods: prev?.id === session.user.id ? prev.authMethods ?? [] : [],
    }) as AuthMe);
  }, []);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    if (refreshPromiseRef.current) return refreshPromiseRef.current;

    const run = (async () => {
      try {
        const session = await authApi.refresh();
        accessTokenRef.current = session.accessToken;
        setAccessToken(session.accessToken);
        // Hydrate full user (includes authMethods)
        try {
          const me = await authApi.me(async () => session.accessToken);
          setBackendUser(me);
        } catch {
          setBackendUser({
            ...session.user,
            authMethods: [],
          } as AuthMe);
        }
        signedOutRef.current = false;
        return true;
      } catch (err) {
        // Only clear on auth failures; network errors keep existing state.
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          clearBackendSession();
        }
        return false;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = run;
    return run;
  }, [clearBackendSession]);

  // Register refresh handler for api client automatic 401 retry.
  useEffect(() => {
    setAuthRefreshHandler(async () => {
      const ok = await refreshSession();
      return ok ? accessTokenRef.current : null;
    });
    return () => setAuthRefreshHandler(null);
  }, [refreshSession]);

  // Bootstrap: try cookie-based refresh once.
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await refreshSession();
      } finally {
        if (mounted) setBackendRestoring(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshSession]);

  // If we have an access token but missing authMethods, hydrate.
  useEffect(() => {
    if (!accessToken || !backendUser || (backendUser.authMethods && backendUser.authMethods.length > 0)) return;
    let cancelled = false;
    (async () => {
      try {
        const me = await authApi.me(async () => accessTokenRef.current);
        if (!cancelled) setBackendUser(me);
      } catch {
        // ignore; session may still be usable
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [accessToken, backendUser]);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    // Prefer ApplyTrack password-session access token.
    if (accessTokenRef.current) return accessTokenRef.current;
    // Fall back to Clerk session token (for Clerk-authenticated users).
    if (clerkSignedIn) {
      try {
        return await getClerkToken();
      } catch {
        return null;
      }
    }
    return null;
  }, [clerkSignedIn, getClerkToken]);

  const signInWithPassword = useCallback(
    async (input: { email: string; password: string }) => {
      const session = await authApi.login(input);
      applySession(session);
      // Hydrate authMethods in background.
      try {
        const me = await authApi.me(async () => session.accessToken);
        setBackendUser(me);
      } catch {
        // keep login-session user
      }
      signedOutRef.current = false;
      return session.user;
    },
    [applySession],
  );

  const signOut = useCallback(async () => {
    if (signedOutRef.current) return;
    signedOutRef.current = true;

    // refresh cookie is HttpOnly (not readable); csrf/hint cookies are readable.
    const hadBackendSession =
      !!accessTokenRef.current ||
      !!getCookieSafe("applytrack_csrf") ||
      !!getCookieSafe("applytrack_has_session");
    const hadClerk = clerkSignedIn;

    // Clear local state first to make UI responsive.
    clearBackendSession();

    // Best-effort backend logout (revokes refresh session + clears cookies).
    if (hadBackendSession) {
      try {
        await authApi.logout();
      } catch {
        // ignore; local state already cleared
      }
    }

    // Clear local hint cookie used by middleware for password sessions.
    if (typeof document !== "undefined") {
      document.cookie = "applytrack_has_session=; path=/; max-age=0; samesite=lax";
    }

    if (hadClerk) {
      try {
        await clerkSignOut({ redirectUrl: "/login" });
        return;
      } catch {
        // fall through
      }
    }

    router.replace("/login");
  }, [clearBackendSession, clerkSignedIn, clerkSignOut, router]);

  // On 401 from API calls, attempt a single refresh; sign out if it fails.
  useEffect(() => {
    function handleUnauthorized() {
      void (async () => {
        // If we have a backend session (or might have cookies), try refresh once.
        const refreshed = await refreshSession();
        if (refreshed) return;
        // No backend session; if Clerk is signed in let Clerk flow handle it, else sign out.
        if (clerkSignedIn) {
          // Clerk token may have expired; force clerk signout.
          await signOut();
          return;
        }
        if (accessTokenRef.current || backendUser) {
          await signOut();
        }
      })();
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized as EventListener);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized as EventListener);
    };
  }, [backendUser, clerkSignedIn, refreshSession, signOut]);

  const clerkMappedUser = useMemo<AuthUser | null>(() => {
    if (!clerkUser) return null;
    const name =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
      clerkUser.username ||
      null;
    return {
      id: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress ?? null,
      name,
      source: "clerk",
    };
  }, [clerkUser]);

  const user = useMemo<AuthUser | null>(() => {
    if (backendUser) return mapBackendUser(backendUser, "password");
    return clerkMappedUser;
  }, [backendUser, clerkMappedUser]);

  const isSignedIn = !!backendUser || clerkSignedIn;
  const isRestoring = backendRestoring || !clerkLoaded;

  const value = useMemo<AuthContextValue>(
    () => ({
      userId: backendUser?.id ?? clerkUserId ?? null,
      user,
      isSignedIn,
      isRestoring,
      getAccessToken,
      accessToken,
      signInWithPassword,
      signOut,
      refreshSession,
    }),
    [
      accessToken,
      backendUser,
      clerkUserId,
      getAccessToken,
      isRestoring,
      isSignedIn,
      refreshSession,
      signInWithPassword,
      signOut,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function getCookieSafe(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((p) => p.startsWith(`${name}=`));
  return match ? match.slice(name.length + 1) : null;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
