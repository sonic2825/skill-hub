import { ApiResponse } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api";

export async function apiFetch<T>(path: string, init?: RequestInit & { userEmail?: string }): Promise<T> {
  const headers = new Headers(init?.headers ?? {});
  headers.set("x-mock-user", init?.userEmail ?? "viewer@example.com");
  if (!(init?.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const payload = (await response.json()) as ApiResponse<T> & { error?: unknown };
  if (!response.ok || !payload.success) {
    throw new Error(typeof payload.error === "string" ? payload.error : "Request failed");
  }

  return payload.data;
}
