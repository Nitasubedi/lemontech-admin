"use client";

import { useParams, notFound } from "next/navigation";
import ModulePage, {
  type Column,
  type Row,
} from "@/components/dashboard/ModulePage";

type Config = {
  title: string;
  description: string;
  addLabel?: string;
  statusKey?: string;
  columns: Column[];
  rows: Row[]; // TODO (API): replace sample rows with fetched data
};

const modules: Record<string, Config> = {
  blogs: {
    title: "Blogs",
    description: "Write, publish and unpublish articles.",
    addLabel: "New post",
    statusKey: "status",
    columns: [
      { key: "title", label: "Post" },
      { key: "category", label: "Category" },
      { key: "status", label: "Status" },
      { key: "date", label: "Date" },
    ],
    rows: [
      {
        id: "1",
        title: "Next.js vs. WordPress",
        category: "Web Development",
        status: "Published",
        date: "Nov 18, 2026",
      },
      {
        id: "2",
        title: "What Is AEO?",
        category: "AEO & SEO",
        status: "Published",
        date: "Nov 10, 2026",
      },
      {
        id: "3",
        title: "Promotional Videos for Brands",
        category: "Digital Marketing",
        status: "Draft",
        date: "Oct 29, 2026",
      },
    ],
  },
  services: {
    title: "Services",
    description: "Control which services appear on the website.",
    addLabel: "Add service",
    statusKey: "status",
    columns: [
      { key: "title", label: "Service" },
      { key: "category", label: "Category" },
      { key: "order", label: "Order" },
      { key: "status", label: "Status" },
    ],
    rows: [
      {
        id: "1",
        title: "WordPress",
        category: "Web Development",
        order: "1",
        status: "Visible",
      },
      {
        id: "2",
        title: "Next.js",
        category: "Web Development",
        order: "2",
        status: "Visible",
      },
      {
        id: "3",
        title: "Promotional Video",
        category: "Digital Marketing",
        order: "3",
        status: "Hidden",
      },
    ],
  },
  jobs: {
    title: "Jobs",
    description: "Open and close positions on the careers page.",
    addLabel: "Add job",
    statusKey: "status",
    columns: [
      { key: "title", label: "Position" },
      { key: "department", label: "Department" },
      { key: "type", label: "Type" },
      { key: "status", label: "Status" },
    ],
    rows: [
      {
        id: "1",
        title: "Frontend Developer",
        department: "Engineering",
        type: "Full-time",
        status: "Open",
      },
      {
        id: "2",
        title: "Video Editor",
        department: "Creative",
        type: "Contract",
        status: "Closed",
      },
    ],
  },
  applications: {
    title: "Applications",
    description: "Review candidates and update their status.",
    statusKey: "status",
    columns: [
      { key: "name", label: "Candidate" },
      { key: "job", label: "Applied for" },
      { key: "email", label: "Email" },
      { key: "status", label: "Status" },
    ],
    rows: [
      {
        id: "1",
        name: "Sita Sharma",
        job: "Frontend Developer",
        email: "sita@example.com",
        status: "New",
      },
      {
        id: "2",
        name: "Ram Thapa",
        job: "Graphic Designer",
        email: "ram@example.com",
        status: "Reviewed",
      },
      {
        id: "3",
        name: "Anita Rai",
        job: "Frontend Developer",
        email: "anita@example.com",
        status: "Shortlisted",
      },
    ],
  },
  enquiries: {
    title: "Enquiries",
    description: "Messages sent from the contact form.",
    statusKey: "status",
    columns: [
      { key: "name", label: "From" },
      { key: "email", label: "Email" },
      { key: "message", label: "Message" },
      { key: "status", label: "Status" },
    ],
    rows: [
      {
        id: "1",
        name: "Himal Traders",
        email: "info@himal.com",
        message: "Need an online store...",
        status: "New",
      },
      {
        id: "2",
        name: "Pooja K.",
        email: "pooja@example.com",
        message: "SEO package pricing?",
        status: "Read",
      },
    ],
  },
  users: {
    title: "Users",
    description: "Change who can access the dashboard.",
    statusKey: "role",
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "joined", label: "Joined" },
      { key: "role", label: "Role" },
    ],
    rows: [
      {
        id: "1",
        name: "Deepak",
        email: "deepak@lemontech.com",
        joined: "Dec 10, 2026",
        role: "Admin",
      },
      {
        id: "2",
        name: "Nita Subedi",
        email: "nita@lemontech.com",
        joined: "Dec 11, 2026",
        role: "Editor",
      },
      {
        id: "3",
        name: "Visitor One",
        email: "visitor@example.com",
        joined: "Dec 12, 2026",
        role: "User",
      },
    ],
  },
};

export default function ModuleRoute() {
  const { module } = useParams<{ module: string }>();
  const config = modules[module];
  if (!config) notFound();
  return <ModulePage {...config} />;
}
