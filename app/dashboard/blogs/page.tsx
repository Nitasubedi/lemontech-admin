"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Star,
  RefreshCw,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { listBlogs, deleteBlog, type Blog } from "@/lib/blogApi";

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

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setBlogs(await listBlogs());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load blogs");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(slug: string) {
    if (!confirm("Delete this blog? This can't be undone.")) return;
    setError("");
    try {
      await deleteBlog(slug);
      setBlogs((prev) => prev.filter((b) => b.slug !== slug));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  }

  useEffect(() => {
    let active = true;

    listBlogs()
      .then((items) => {
        if (active) setBlogs(items);
      })
      .catch((e) => {
        if (active) {
          setError(e instanceof Error ? e.message : "Failed to load blogs");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.tags?.some((t) => t.toLowerCase().includes(q)),
    );
  }, [blogs, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  // Keeps the page valid after deleting the last item on a page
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
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Blogs</h1>
          <p className="mt-1 text-sm text-slate-600">
            Write and manage the articles shown on the website.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            aria-label="Refresh"
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 shadow-xs transition hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/dashboard/blogs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" /> Add blog
          </Link>
        </div>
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
            placeholder="Search blogs..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100"
          />
        </div>
        <span className="text-xs text-slate-500">
          {filtered.length} {filtered.length === 1 ? "blog" : "blogs"}
        </span>
      </div>

      {error && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#fcfcfd] text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Post</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Author</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Tags</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-slate-500"
                >
                  Loading blogs...
                </td>
              </tr>
            )}
            {!loading && shown.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-slate-500"
                >
                  {blogs.length === 0
                    ? "No blogs yet. Click “Add blog” to create the first one."
                    : "Nothing found."}
                </td>
              </tr>
            )}
            {shown.map((b) => (
              <tr key={b.slug} className="hover:bg-yellow-50/40">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {b.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={b.imageUrl}
                        alt=""
                        className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="h-11 w-16 shrink-0 rounded-lg bg-slate-100" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900">{b.title}</p>
                        {b.featured && (
                          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500">/{b.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-800">
                    {b.category}
                  </span>
                </td>
                <td className="px-5 py-4 text-slate-600">{b.author?.name}</td>
                <td className="px-5 py-4 text-slate-600">{b.date}</td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {b.tags?.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/dashboard/blogs/${encodeURIComponent(b.slug)}/edit`}
                      aria-label={`Edit ${b.title}`}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-yellow-50 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(b.slug)}
                      aria-label={`Delete ${b.title}`}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Pagination (only shown when there is more than one page) */}
      {!loading && totalPages > 1 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Showing <b className="text-slate-900">{startIndex + 1}</b> to{" "}
            <b className="text-slate-900">
              {Math.min(startIndex + PER_PAGE, filtered.length)}
            </b>{" "}
            of <b className="text-slate-900">{filtered.length}</b> blogs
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
    </div>
  );
}
