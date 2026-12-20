"use client";

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const OFFLINE = "We couldn't reach the server. Check your connection and try again.";

export async function post<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new ApiError("offline", OFFLINE);
  }
  const data = (await response.json().catch(() => null)) as { error?: { code: string; message: string } } | null;
  if (!response.ok) throw new ApiError(data?.error?.code ?? "unknown", data?.error?.message ?? OFFLINE);
  return data as T;
}

export const messageOf = (error: unknown): string => (error instanceof ApiError ? error.message : OFFLINE);
