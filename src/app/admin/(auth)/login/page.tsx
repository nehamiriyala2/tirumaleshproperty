import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy-950 px-4 py-12 font-sans">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-gold-500 font-display text-2xl font-bold text-navy-950">
            T
          </span>
          <h1 className="mt-4 font-sans text-xl font-bold text-white">Tirumalesh Developers</h1>
          <p className="text-sm text-navy-200">Admin panel sign in</p>
        </div>
        <LoginForm next={next?.startsWith("/admin") ? next : ""} />
      </div>
    </main>
  );
}
