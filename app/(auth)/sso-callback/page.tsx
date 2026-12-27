"use client";

import { useRouter } from "next/navigation";
import { HandleSSOCallback } from "@clerk/nextjs";
import { Spinner } from "@/components/ui/spinner";

export default function SsoCallbackPage() {
  const router = useRouter();

  return (
    <main className="flex min-h-[calc(100svh-1rem)] flex-col items-center justify-center gap-3 lg:min-h-[calc(100svh-2rem)]">
      <Spinner className="size-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">Completing sign in...</p>
      <HandleSSOCallback
        navigateToApp={({ decorateUrl }) => {
          const destination = decorateUrl("/dashboard");

          if (destination.startsWith("http")) {
            window.location.href = destination;
            return;
          }

          router.replace(destination);
        }}
        navigateToSignIn={() => router.replace("/login")}
        navigateToSignUp={() => router.replace("/register")}
      />
    </main>
  );
}
