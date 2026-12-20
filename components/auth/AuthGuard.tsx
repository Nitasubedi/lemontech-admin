"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";

const subscribe = () => () => {};

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const token = useSyncExternalStore(
    subscribe,
    () => getToken() ?? "",
    () => null,
  );

  useEffect(() => {
    if (token === "") router.replace("/login");
  }, [token, router]);

  if (!token) return null;
  return <>{children}</>;
}
