export interface SafeUser {
  id: string;
  clerkId: string | null;
  name: string | null;
  email: string;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AuthMethod = "PASSWORD" | "CLERK";

export interface AuthMe extends SafeUser {
  authMethods: AuthMethod[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  csrfToken: string;
  user: SafeUser;
}

export interface MessageResponse {
  message: string;
}

export interface SignupResponse extends MessageResponse {
  user: SafeUser;
}

export interface VerifyEmailResponse extends MessageResponse {
  user: SafeUser;
}

export interface VerifyResetOtpResponse {
  resetGrant: string;
  expiresAt: string;
}
