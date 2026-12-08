import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Вхід",
};

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="flex w-full max-w-sm flex-col items-center gap-8">
        <Link href="/" className="rounded-md">
          <Logo alt="ХАІ ГІС — на головну" className="h-14" eager />
        </Link>
        <div className="w-full border-t-4 border-brand bg-background p-8 shadow-xl shadow-black/5">
          <div className="mb-6 flex flex-col gap-1.5 text-center">
            <h1 className="font-heading text-xl font-black text-brand-blue uppercase">Вхід для редакторів</h1>
            <p className="text-sm text-muted-foreground">Керування новинами, галереєю та музеєм</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
