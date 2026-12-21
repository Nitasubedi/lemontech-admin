"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  RefreshCw,
  X,
  Mail,
  Phone,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { listEnquiries, type Enquiry } from "@/lib/enquiryApi";

const PER_PAGE = 8;

// Builds [1, "...", 4, 5, 6, "...", 12] style page lists
function pageList(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}

function when(iso: string) {
  const d = new Date(iso);
  return isNaN(+d)
    ? iso
    : d.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

export default function EnquiriesPage() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Enquiry | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setItems(await listEnquiries());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load enquiries");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function initialLoad() {
      try {
        const enquiries = await listEnquiries();
        if (active) setItems(enquiries);
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : "Failed to load enquiries");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void initialLoad();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((e) =>
      [e.name, e.email, e.phone, e.subject, e.message].some((v) =>
        v.toLowerCase().includes(q),
      ),
    );
  }, [items, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const startIndex = (current - 1) * PER_PAGE;
  const shown = filtered.slice(startIndex, startIndex + PER_PAGE);

  function goTo(p: number) {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
            Manage
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            Enquiries
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Messages submitted through the contact form on the live website.
          </p>
        </div>
        <button
          onClick={load}
          aria-label="Refresh"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />{" "}
          Refresh
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, message..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100"
          />
        </div>
        <span className="text-xs text-slate-500">
          {filtered.length} {filtered.length === 1 ? "enquiry" : "enquiries"}
        </span>
      </div>

      {error && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#fcfcfd] text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">From</th>
              <th className="px-5 py-3">Contact</th>
              <th className="px-5 py-3">Message</th>
              <th className="px-5 py-3">Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-10 text-center text-slate-500"
                >
                  Loading enquiries...
                </td>
              </tr>
            )}
            {!loading && shown.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-10 text-center text-slate-500"
                >
                  {items.length === 0 ? "No enquiries yet." : "Nothing found."}
                </td>
              </tr>
            )}
            {shown.map((e) => (
              <tr
                key={e.id}
                onClick={() => setSelected(e)}
                className="cursor-pointer hover:bg-yellow-50/40"
              >
                <td className="px-5 py-4">
                  <p className="font-bold text-slate-900">{e.name || "—"}</p>
                  {e.subject && (
                    <p className="text-xs text-slate-500">{e.subject}</p>
                  )}
                </td>
                <td className="px-5 py-4 text-slate-600">
                  <p>{e.email}</p>
                  {e.phone && (
                    <p className="text-xs text-slate-500">{e.phone}</p>
                  )}
                </td>
                <td className="max-w-xs px-5 py-4 text-slate-600">
                  <p className="line-clamp-2">{e.message}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                  {when(e.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination (only shown when there is more than one page) */}
      {!loading && totalPages > 1 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Showing <b className="text-slate-900">{startIndex + 1}</b> to{" "}
            <b className="text-slate-900">
              {Math.min(startIndex + PER_PAGE, filtered.length)}
            </b>{" "}
            of <b className="text-slate-900">{filtered.length}</b> enquiries
          </p>

          <nav aria-label="Pagination" className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            {pageList(current, totalPages).map((p, i) =>
              p === "..." ? (
                <span
                  key={`dots-${i}`}
                  className="px-1.5 text-sm text-slate-400"
                >
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => goTo(p)}
                  aria-current={p === current ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-xl px-3 text-sm font-semibold transition ${
                    p === current
                      ? "bg-yellow-400 text-slate-900 shadow-xs"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-yellow-300 hover:bg-yellow-50 hover:text-slate-900"
                  }`}
                >
                  {p}
                </button>
              ),
            )}

            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current === totalPages}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200/80 bg-[#fcfcfd] p-7 shadow-2xl sm:p-8"
            >
              <button
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>

              <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
                Enquiry
              </span>
              <h2 className="mt-1 pr-8 text-2xl font-extrabold tracking-tight text-slate-900">
                {selected.name || "Unknown sender"}
              </h2>
              {selected.subject && (
                <span className="mt-2 inline-block rounded-full border border-yellow-200 bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-800">
                  {selected.subject}
                </span>
              )}

              <div className="mt-6 space-y-3 text-sm">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(selected.email)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-900"
                >
                  <Mail className="h-4 w-4 text-yellow-600" /> {selected.email}
                </a>
                {selected.phone && (
                  <a
                    href={`tel:${selected.phone}`}
                    className="flex items-center gap-3 text-slate-700 hover:text-slate-900"
                  >
                    <Phone className="h-4 w-4 text-yellow-600" />{" "}
                    {selected.phone}
                  </a>
                )}
                <p className="flex items-center gap-3 text-slate-500">
                  <Calendar className="h-4 w-4 text-yellow-600" />{" "}
                  {when(selected.createdAt)}
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Message
                </p>
                <p className="mt-2 max-h-60 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                  {selected.message}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(selected.email)}&su=${encodeURIComponent(
                    `Re: ${selected.subject || "Your enquiry"}`,
                  )}&body=${encodeURIComponent(`Hi ${selected.name || ""},\n\nThank you for contacting Lemon Tech Nepal.\n\n`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
                >
                  <Mail className="h-4 w-4" /> Reply with Gmail
                </a>
                <button
                  onClick={() => setSelected(null)}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
