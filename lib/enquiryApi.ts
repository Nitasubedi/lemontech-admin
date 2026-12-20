export type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
};

const s = (v: unknown) => (v == null ? "" : String(v));

function normalize(r: Record<string, unknown>, i: number): Enquiry {
  return {
    id: s(r.id ?? r._id ?? i),
    name: s(r.name),
    email: s(r.email),
    phone: s(r.phone),
    subject: s(r.subject),
    message: s(r.message),
    createdAt: s(r.createdAt ?? r.created_at ?? r.date),
  };
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const res = await fetch("/api/admin/enquiries", { cache: "no-store", credentials: "include" });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message ?? data?.error ?? `Request failed (${res.status})`);
  }

  const list: unknown[] = Array.isArray(data)
    ? data
    : data?.data ?? data?.contacts ?? data?.enquiries ?? [];

  return list
    .map((r, i) => normalize(r as Record<string, unknown>, i))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}