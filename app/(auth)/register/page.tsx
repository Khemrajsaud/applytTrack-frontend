import Link from "next/link";
import { LoginVisual } from "@/components/auth/login-visual";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <main className="mx-auto grid min-h-[calc(100svh-1rem)] max-w-[1600px] overflow-hidden rounded-[22px] border border-white bg-white shadow-[0_18px_70px_-45px_rgba(30,41,59,0.24)] lg:min-h-[calc(100svh-2rem)] lg:grid-cols-[1.05fr_0.95fr]">
      <LoginVisual />
      <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
        <div className="w-full max-w-[380px]">
          <RegisterForm />
          <p className="mt-4 text-center text-[10px] text-slate-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-blue-600 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
