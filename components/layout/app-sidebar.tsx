
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CalendarClock,
  Bell,
  CircleUserRound,
  Settings,
  LogOut,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/providers/auth-provider";

interface AppSidebarProps {
  open: boolean;
  onClose: () => void;
}

const navigationItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Applications",
    href: "/applications",
    icon: BriefcaseBusiness,
  },
  {
    name: "Companies",
    href: "/companies",
    icon: Building2,
  },
  {
    name: "Interviews",
    href: "/interviews",
    icon: CalendarDays,
  },
  {
    name: "Follow-ups",
    href: "/follow-ups",
    icon: CalendarClock,
  },
  {
    name: "Reminders",
    href: "/reminders",
    icon: Bell,
  },
];

const preferenceItems = [
  {
    name: "Profile",
    href: "/profile",
    icon: CircleUserRound,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export function AppSidebar({ open, onClose }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
            ? `Your Clerk session could not be ended cleanly: ${error.message}`
            : "Your Clerk session could not be ended cleanly.",
        type: "error",
      });
      router.replace("/login");
    } finally {
      onClose();
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform duration-200 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center border-b border-border px-6">
          <span className="text-lg font-bold text-foreground">
            ApplyTrack
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/dashboard"
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon size={18} strokeWidth={1.8} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <section className="border-t border-border p-4">
          <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Preferences
          </h2>
          <div className="space-y-1">
            {preferenceItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  {item.name}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 border-t border-border pt-3">
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={18} strokeWidth={1.8} />
              {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </section>
      </aside>
    </>
  );
}
