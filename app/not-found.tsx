import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fcfcfd] p-4 text-slate-900">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-xl sm:p-12">
        <div
          aria-hidden
          className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-yellow-300/30 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-yellow-200/30 blur-3xl"
        />

        <div className="relative">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700">
            <SearchX className="h-7 w-7" />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-yellow-600">
            Error 404
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight">
            Page not found
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-slate-600">
            The page you are looking for doesn&rsquo;t exist or has been moved.
          </p>
          <Link
            href="/dashboard"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" /> Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
