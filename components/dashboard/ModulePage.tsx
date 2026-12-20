"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

export type Column = { key: string; label: string };
export type Row = Record<string, string> & { id: string };

type Props = {
  title: string;
  description: string;
  addLabel?: string;
  columns: Column[];
  rows: Row[];
  statusKey?: string;
};

function badge(value: string) {
  const v = value.toLowerCase();
  if (["published", "visible", "open", "new", "admin"].includes(v))
    return "bg-yellow-50 text-yellow-800";
  if (["rejected", "closed"].includes(v)) return "bg-red-50 text-red-700";
  if (["shortlisted", "editor", "reviewed"].includes(v))
    return "bg-slate-900 text-white";
  return "bg-slate-100 text-slate-600";
}

export default function ModulePage({
  title,
  description,
  addLabel,
  columns,
  rows,
  statusKey,
}: Props) {
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      Object.values(r).some((v) => v.toLowerCase().includes(q)),
    );
  }, [rows, query]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
            Manage
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        </div>
        {addLabel && (
          <button className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800">
            <Plus className="h-4 w-4" /> {addLabel}
          </button>
        )}
      </div>

      <div className="relative mt-6 w-full sm:w-80">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${title.toLowerCase()}...`}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#fcfcfd] text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="px-5 py-3">
                  {c.label}
                </th>
              ))}
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-5 py-10 text-center text-slate-500"
                >
                  Nothing found.
                </td>
              </tr>
            )}
            {shown.map((r) => (
              <tr key={r.id} className="hover:bg-yellow-50/40">
                {columns.map((c, i) => (
                  <td
                    key={c.key}
                    className={`px-5 py-4 ${i === 0 ? "font-bold text-slate-900" : "text-slate-600"}`}
                  >
                    {c.key === statusKey ? (
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${badge(r[c.key])}`}
                      >
                        {r[c.key]}
                      </span>
                    ) : (
                      r[c.key]
                    )}
                  </td>
                ))}
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      title="Edit"
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      title="Delete"
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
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
    </div>
  );
}
