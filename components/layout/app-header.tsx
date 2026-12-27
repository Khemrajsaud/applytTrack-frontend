"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/providers/auth-provider";

interface AppHeaderProps {
  onMenuClick: () => void;
}

function getInitials(name: string | null, email: string | null) {
  const source = name?.trim() || email?.trim() || "MA";
  const parts = source.split(/[\s@._-]+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export function AppHeader({ onMenuClick }: AppHeaderProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayName = user?.name ?? "My Account";
  const displaySubtitle = user?.email ?? "Personal workspace";
  const initials = getInitials(user?.name ?? null, user?.email ?? null);

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await signOut();
      toast.add({
        title: "Signed out",
        description: "You have been signed out of ApplyTrack.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Signed out with a warning",
        description:
          error instanceof Error
            ? `Your session could not be ended cleanly: ${error.message}`
            : "Your session could not be ended cleanly.",
        type: "error",
      });
      router.replace("/login");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
      {/* Left side */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted md:hidden"
        >
          <Menu size={21} />
        </button>

        {/* Search */}
        <div className="relative w-full max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <input
            type="search"
            placeholder="Search applications, companies..."
            className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="ml-3 flex items-center gap-3">
        <button
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-muted-foreground transition hover:bg-muted"
        >
          <Bell size={20} />

          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-card" />
        </button>

        <div className="hidden h-8 w-px bg-border sm:block" />

        <MenuPrimitive.Root modal={false}>
          <MenuPrimitive.Trigger
            aria-label="Account menu"
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex size-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
              {initials}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-foreground">
                {displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {displaySubtitle}
              </p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-muted-foreground sm:block"
            />
          </MenuPrimitive.Trigger>

          <MenuPrimitive.Portal>
            <MenuPrimitive.Positioner
              side="bottom"
              align="end"
              sideOffset={8}
              className="z-50 outline-none"
            >
              <MenuPrimitive.Popup className="w-64 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg outline-none">
                <div className="border-b border-border px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {displaySubtitle}
                  </p>
                </div>

                <div className="pt-1">
                  <MenuPrimitive.Item
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive outline-none transition-colors data-[highlighted]:bg-destructive/10 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60"
                  >
                    <LogOut size={18} strokeWidth={1.8} />
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </MenuPrimitive.Item>
                </div>
              </MenuPrimitive.Popup>
            </MenuPrimitive.Positioner>
          </MenuPrimitive.Portal>
        </MenuPrimitive.Root>
      </div>
    </header>
  );
}

