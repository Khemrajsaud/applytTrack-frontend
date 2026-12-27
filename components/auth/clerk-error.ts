export function getClerkErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null) {
    const maybeClerkError = error as {
      longMessage?: unknown;
      errors?: unknown;
    };

    if (typeof maybeClerkError.longMessage === "string") {
      return maybeClerkError.longMessage;
    }

    if (
      Array.isArray(maybeClerkError.errors) &&
      maybeClerkError.errors.length > 0
    ) {
      const firstError = maybeClerkError.errors[0] as {
        longMessage?: unknown;
        message?: unknown;
      };

      if (typeof firstError.longMessage === "string") {
        return firstError.longMessage;
      }

      if (typeof firstError.message === "string") {
        return firstError.message;
      }
    }
  }

  return error instanceof Error ? error.message : fallback;
}
