"use client";

import {
  Bell,
  ChevronDown,
  Menu,
  Search,
} from "lucide-react";

interface AppHeaderProps {
  onMenuClick: () => void;
}

export function AppHeader({ onMenuClick }: AppHeaderProps) {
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

        <button className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-muted">
          <div className="flex size-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
            KS
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-foreground">
              My Account
            </p>
            <p className="text-xs text-muted-foreground">
              Personal workspace
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden text-muted-foreground sm:block"
          />
        </button>
      </div>
    </header>
  );
}