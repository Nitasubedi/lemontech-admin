import { getToken } from "./auth";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export type Blog = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  author: { name: string; role: string };
  featured: boolean;
  tags: string[];
  content: string[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = typeof data?.detail === "string" ? data.detail : data?.message;
    throw new Error(msg ?? data?.error ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export async function listBlogs(): Promise<Blog[]> {
  const data = await request<unknown>("/blogs");
  if (Array.isArray(data)) return data as Blog[];
  const obj = data as { data?: Blog[]; blogs?: Blog[] };
  return obj.data ?? obj.blogs ?? [];
}

export async function getBlog(slug: string): Promise<Blog> {
  const data = await request<unknown>(`/blogs/${encodeURIComponent(slug)}`);
  const obj = data as { data?: Blog; blog?: Blog };
  return obj.data ?? obj.blog ?? (data as Blog);
}

export function createBlog(input: Blog) {
  return request<unknown>("/blogs", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBlog(slug: string, input: Blog) {
  return request<unknown>(`/blogs/${encodeURIComponent(slug)}`, {
    method: "PUT", // change to "PATCH" if Swagger says so
    body: JSON.stringify(input),
  });
}

export function deleteBlog(slug: string) {
  return request<unknown>(`/blogs/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
}