const BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";
const TOKEN_KEY = "token";

export const getToken = () =>
  typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);

async function post(path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = typeof data?.detail === "string" ? data.detail : data?.message;
    throw new Error(msg ?? `Request failed (${res.status})`);
  }
  return data;
}

export async function login(email: string, password: string) {
  const data = await post("/auth/login", { email, password }); 
  localStorage.setItem(TOKEN_KEY, data.access_token); 
  return data;
}

export function signup(name: string, email: string, password: string) {
  return post("/auth/signup", { name, email, password }); 
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}

export function logoutAndGoToLogin() {
  logout();
  window.location.assign("/login");
}