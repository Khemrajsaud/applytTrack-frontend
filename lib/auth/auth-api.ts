import { apiRequestData } from "@/lib/api/client";
import type {
  AuthMe,
  AuthSession,
  MessageResponse,
  SafeUser,
  SignupResponse,
  VerifyEmailResponse,
  VerifyResetOtpResponse,
} from "./types";

type GetAccessToken = () => Promise<string | null>;

export const authApi = {
  signup(input: { name: string; email: string; password: string }) {
    return apiRequestData<SignupResponse>("/auth/signup", {
      method: "POST",
      json: input,
      skipCsrf: true,
    });
  },

  verifyEmail(input: { email: string; otp: string }) {
    return apiRequestData<VerifyEmailResponse>("/auth/verify-email", {
      method: "POST",
      json: input,
      skipCsrf: true,
    });
  },

  resendOtp(input: { email: string }) {
    return apiRequestData<MessageResponse>("/auth/resend-otp", {
      method: "POST",
      json: input,
      skipCsrf: true,
    });
  },

  login(input: { email: string; password: string }) {
    // Login sets refresh/csrf cookies; credentials included by default.
    return apiRequestData<AuthSession>("/auth/login", {
      method: "POST",
      json: input,
      skipCsrf: true,
    });
  },

  forgotPassword(input: { email: string }) {
    return apiRequestData<MessageResponse>("/auth/forgot-password", {
      method: "POST",
      json: input,
      skipCsrf: true,
    });
  },

  verifyResetOtp(input: { email: string; otp: string }) {
    return apiRequestData<VerifyResetOtpResponse>("/auth/verify-reset-otp", {
      method: "POST",
      json: input,
      skipCsrf: true,
    });
  },

  resetPassword(input: { resetGrant: string; newPassword: string }) {
    return apiRequestData<MessageResponse>("/auth/reset-password", {
      method: "POST",
      json: input,
      skipCsrf: true,
    });
  },

  /**
   * Refresh session using the HttpOnly refresh cookie (and CSRF double-submit).
   * Backend also accepts {refreshToken} in body, but cookie mode is preferred.
   */
  refresh() {
    return apiRequestData<AuthSession>("/auth/refresh", {
      method: "POST",
      json: {},
      // CSRF header is injected automatically by client when cookie is present.
    });
  },

  logout(input?: { refreshToken?: string }) {
    return apiRequestData<MessageResponse>("/auth/logout", {
      method: "POST",
      json: input ?? {},
    });
  },

  logoutAll(getAccessToken: GetAccessToken) {
    return apiRequestData<MessageResponse>("/auth/logout-all", {
      method: "POST",
      json: {},
      getAccessToken,
    });
  },

  changePassword(getAccessToken: GetAccessToken, input: { currentPassword: string; newPassword: string }) {
    return apiRequestData<MessageResponse>("/auth/change-password", {
      method: "POST",
      json: input,
      getAccessToken,
    });
  },

  me(getAccessToken: GetAccessToken) {
    return apiRequestData<AuthMe>("/auth/me", {
      method: "GET",
      getAccessToken,
    });
  },

  requestAccountLink(getAccessToken: GetAccessToken) {
    // Clerk-authenticated user (getAccessToken should return Clerk session token)
    return apiRequestData<MessageResponse>("/auth/request-account-link", {
      method: "POST",
      json: {},
      getAccessToken,
    });
  },

  linkPassword(getAccessToken: GetAccessToken, input: { otp: string; password: string }) {
    return apiRequestData<MessageResponse>("/auth/link-password", {
      method: "POST",
      json: input,
      getAccessToken,
    });
  },

  linkClerk(getAccessToken: GetAccessToken, clerkToken: string) {
    // getAccessToken returns ApplyTrack access token (password session).
    return apiRequestData<MessageResponse>("/auth/link-clerk", {
      method: "POST",
      json: {},
      getAccessToken,
      headers: {
        "X-Clerk-Token": clerkToken,
      },
    });
  },

  // Convenience: users resource profile (SafeUser only)
  usersMe(getAccessToken: GetAccessToken) {
    return apiRequestData<SafeUser>("/users/me", {
      method: "GET",
      getAccessToken,
    });
  },
};
