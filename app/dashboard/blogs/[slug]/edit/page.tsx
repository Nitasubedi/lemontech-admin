"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getBlog, type Blog } from "@/lib/blogApi";
import BlogForm from "@/components/dashboard/BlogForm";

export default function EditBlogPage() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getBlog(slug)
      .then((b) => {
        if (active) setBlog(b);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Could not load blog");
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (error)
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    );
  if (!blog) return <p className="text-slate-500">Loading...</p>;

  return (
    <div>
      <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
        Manage
      </span>
      <h1 className="mb-6 mt-1 text-3xl font-extrabold tracking-tight">
        Edit blog
      </h1>
      <BlogForm initial={blog} />
    </div>
  );
}
