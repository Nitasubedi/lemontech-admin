import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs sm:p-10">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700">
          <SearchX className="h-6 w-6" />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-yellow-600">
          Error 404
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This section isn&rsquo;t available yet, or the page doesn&rsquo;t
          exist.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to overview
        </Link>
      </div>
    </div>
  );
}
