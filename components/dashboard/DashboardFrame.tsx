"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Layers,
  Inbox,
  MessageSquare,
  Users,
  Menu,
  X,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/auth";
import AuthGuard from "@/components/auth/AuthGuard";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/blogs", label: "Blogs", icon: FileText },
  { href: "/dashboard/services", label: "Services", icon: Layers },
  { href: "/dashboard/jobs", label: "Jobs", icon: Briefcase },
  { href: "/dashboard/applications", label: "Applications", icon: Inbox },
  { href: "/dashboard/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/dashboard/users", label: "Users", icon: Users },
];

// TODO (API): replace with the logged-in user's name and role
const user = { name: "Admin User", role: "admin" };

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <div className="flex h-full flex-col">
      <div className="px-6 py-6">
        <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
          Lemon Tech
        </span>
        <p className="text-xl font-extrabold tracking-tight">Admin Panel</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/dashboard"
              ? pathname === href
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-yellow-400 text-slate-900 shadow-xs"
                  : "text-slate-600 hover:bg-yellow-50 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-slate-100 p-4">
        <a
          href={process.env.NEXT_PUBLIC_SITE_URL ?? "/"}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View website
        </a>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-sm font-extrabold text-yellow-800">
            {user.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="inline-block rounded-full bg-yellow-50 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-yellow-800">
              {user.role}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            onNavigate?.();
            router.push("/login");
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </div>
  );
}

export default function DashboardFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-[#fcfcfd] text-slate-900">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200/80 bg-white md:block">
          <SidebarContent />
        </aside>

        <AnimatePresence>
          {open && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-xl md:hidden"
              >
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="absolute right-3 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
                <SidebarContent onNavigate={() => setOpen(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 md:px-10">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <p className="text-sm text-slate-500">
                Signed in as{" "}
                <span className="font-bold text-slate-900">{user.name}</span>
              </p>
            </div>
            <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold capitalize text-yellow-800">
              {user.role}
            </span>
          </header>
          <main className="flex-1 p-4 sm:p-6 md:p-10">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
