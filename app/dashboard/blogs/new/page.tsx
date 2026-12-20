import BlogForm from "@/components/dashboard/BlogForm";

export default function NewBlogPage() {
  return (
    <div>
      <span className="text-xs font-bold uppercase tracking-widest text-yellow-600">
        Blogs
      </span>
      <h1 className="mb-8 mt-1 text-3xl font-extrabold tracking-tight">
        Add blog
      </h1>
      <BlogForm />
    </div>
  );
}
