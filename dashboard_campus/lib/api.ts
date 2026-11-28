import { auth } from "@/auth";
import { redirect } from "next/navigation";

/** Call your backend from server components / server actions with the user's token. */
export async function backendFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = await auth();
  if (!session?.backendToken) redirect("/login");

  const res = await fetch(`${process.env.BACKEND_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
      Authorization: `Token ${session.backendToken}`,
    },
    cache: "no-store",
  });

  // Django no longer knows the token (database reset, signed out elsewhere). The cookie still holds it, so a plain
  // /login would send the user straight back here: ?error= makes the login page show the form instead of
  // redirecting, and signing in again replaces the cookie (DOCS.md §33).
  if (res.status === 401) redirect("/login?error=SessionExpired");
  if (res.status === 204) return undefined as T;
  if (!res.ok) throw new Error(`Backend error ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}