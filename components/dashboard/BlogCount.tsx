"use client";

import { useEffect, useState } from "react";
import { listBlogs } from "@/lib/blogApi";

export default function BlogCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    listBlogs()
      .then((blogs) => setCount(blogs.length))
      .catch(() => setCount(null));
  }, []);

  return <>{count ?? "–"}</>;
}
