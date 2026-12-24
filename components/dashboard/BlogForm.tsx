"use client";

import { useState, useSyncExternalStore } from "react";
import { Loader2, X } from "lucide-react";
import { createBlog, updateBlog, type Blog } from "@/lib/blogApi";

const CATEGORIES = ["Web Development", "AEO & SEO", "Digital Marketing"];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

// "December 18, 2026" -> "2026-12-18" (for the date input when editing)
function toInputDate(text: string) {
  const t = Date.parse(`${text} UTC`);
  return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10);
}

// Today's local date: empty during prerender, filled in the browser
const subscribe = () => () => {};
const getToday = () => new Date().toLocaleDateString("en-CA");
const getServerToday = () => "";

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100";
const label = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function BlogForm({ initial }: { initial?: Blog }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [readTime, setReadTime] = useState(initial?.readTime ?? "5 min read");
  const [pickedDate, setPickedDate] = useState(
    initial ? toInputDate(initial.date) : "",
  );
  const today = useSyncExternalStore(subscribe, getToday, getServerToday);
  const date = pickedDate || today;
  const [authorName, setAuthorName] = useState(
    initial?.author?.name ?? "Lemon Tech Nepal",
  );
  const [authorRole, setAuthorRole] = useState(
    initial?.author?.role ?? "Digital Marketing Team",
  );
  const [tags, setTags] = useState(initial?.tags?.join(", ") ?? "");
  const [content, setContent] = useState(initial?.content?.join("\n\n") ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [image, setImage] = useState(initial?.imageUrl ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length === 0)
      return setError("Please write the article content.");

    const payload: Blog = {
      slug: slug.trim() || slugify(title),
      title: title.trim(),
      excerpt: excerpt.trim(),
      category,
      readTime: readTime.trim(),
      date: formatDate(date),
      author: { name: authorName.trim(), role: authorRole.trim() },
      featured,
      imageUrl: image.trim() || null,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      content: paragraphs,
    };

    setSaving(true);
    try {
      if (initial) {
        await updateBlog(initial.slug, payload);
      } else {
        await createBlog(payload);
      }
      window.location.href = "/dashboard/blogs";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8"
    >
      <div>
        <label className={label}>Title</label>
        <input
          className={field}
          value={title}
          required
          placeholder="e.g. Next.js vs. WordPress for Businesses"
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
      </div>

      <div>
        <label className={label}>Slug (URL name)</label>
        <input
          className={`${field} ${initial ? "bg-slate-50 text-slate-500" : ""}`}
          value={slug}
          required
          readOnly={!!initial}
          placeholder="nextjs-vs-wordpress"
          onChange={(e) => {
            setSlug(slugify(e.target.value));
            setSlugTouched(true);
          }}
        />
      </div>

      <div>
        <label className={label}>Excerpt</label>
        <textarea
          className={field}
          rows={3}
          value={excerpt}
          required
          minLength={10}
          placeholder="One or two lines shown on the blog list"
          onChange={(e) => setExcerpt(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className={label}>Category</label>
          <select
            className={field}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Read time</label>
          <input
            className={field}
            value={readTime}
            required
            placeholder="5 min read"
            onChange={(e) => setReadTime(e.target.value)}
          />
        </div>
        <div>
          <label className={label}>Date</label>
          <input
            className={field}
            type="date"
            value={date}
            required
            onChange={(e) => setPickedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label}>Author name</label>
          <input
            className={field}
            value={authorName}
            required
            onChange={(e) => setAuthorName(e.target.value)}
          />
        </div>
        <div>
          <label className={label}>Author role</label>
          <input
            className={field}
            value={authorRole}
            required
            onChange={(e) => setAuthorRole(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className={label}>Tags (comma separated)</label>
        <input
          className={field}
          value={tags}
          placeholder="Next.js, SEO, Performance"
          onChange={(e) => setTags(e.target.value)}
        />
      </div>

      <div>
        <label className={label}>
          Content (leave a blank line between paragraphs)
        </label>
        <textarea
          className={field}
          rows={14}
          value={content}
          required
          placeholder={"First paragraph...\n\nSecond paragraph..."}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <div>
        <label className={label}>Image URL (optional)</label>
        <input
          className={field}
          type="url"
          value={image}
          placeholder="https://ik.imagekit.io/lemontech/..."
          onChange={(e) => setImage(e.target.value)}
        />
        {image.trim() && (
          <div className="relative mt-3 w-full max-w-xs overflow-hidden rounded-xl border border-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.trim()}
              alt="Cover preview"
              className="h-40 w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setImage("")}
              aria-label="Remove image"
              className="absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 text-slate-600 shadow-xs transition hover:text-red-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          checked={featured}
          onChange={(e) => setFeatured(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 accent-yellow-500"
        />
        Featured article
      </label>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {initial ? "Save changes" : "Publish blog"}
        </button>

        <button
          type="button"
          onClick={() => {
            window.location.href = "/dashboard/blogs";
          }}
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
