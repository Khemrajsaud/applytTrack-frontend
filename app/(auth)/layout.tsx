import { Inter } from "next/font/google";
import type { ReactNode } from "react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${inter.variable} min-h-svh bg-[#f5f7fc] p-2 font-[var(--font-inter)] sm:p-4`}
    >
      {children}
    </div>
  );
}
