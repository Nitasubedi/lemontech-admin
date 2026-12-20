"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  FileText,
  Briefcase,
  Inbox,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import BlogCount from "@/components/dashboard/BlogCount";

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}; 

const stats = [
  {
    label: "Blog posts",
    value: <BlogCount />,
    icon: FileText,
    href: "/dashboard/blogs",
  },
  { label: "Open jobs", value: "4", icon: Briefcase, href: "/dashboard/jobs" },
  {
    label: "New applications",
    value: "7",
    icon: Inbox,
    href: "/dashboard/applications",
  },
  {
    label: "Unread enquiries",
    value: "3",
    icon: MessageSquare,
    href: "/dashboard/enquiries",
  },
];

const activity = [
  { text: "New application for Frontend Developer", time: "2 hours ago" },
  { text: "New enquiry from Himal Traders", time: "5 hours ago" },
  { text: "Blog post published: Next.js vs WordPress", time: "Yesterday" },
  { text: "Job closed: Video Editor", time: "2 days ago" },
];

export default function DashboardHome() {
  return (
    <div>
      <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
        Dashboard
      </span>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Overview</h1>
      <p className="mt-1 text-sm text-slate-600">
        Manage everything on the Lemon Tech website from here.
      </p>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map(({ label, value, icon: Icon, href }) => (
          <motion.div key={label} variants={fadeUp}>
            <Link
              href={href}
              className="group block rounded-2xl border border-slate-200/70 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-yellow-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600 transition-colors group-hover:bg-yellow-400 group-hover:text-slate-900">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-yellow-600" />
              </div>
              <p className="mt-5 text-3xl font-extrabold">{value}</p>
              <p className="mt-1 text-sm text-slate-600">{label}</p>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
      >
        <h2 className="text-base font-bold">Recent activity</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {activity.map((a) => (
            <li
              key={a.text}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <span className="text-slate-800">{a.text}</span>
              <span className="shrink-0 text-xs text-slate-400">{a.time}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
