"use client";

import { useEffect } from "react";

/**
 * Removes ?error= from the address bar once the login page has shown its notice, without reloading
 * (history.replaceState). A refresh then shows the plain sign-in page instead of the old message.
 * Other parameters such as ?callbackUrl= stay.
 */
export default function ClearErrorParam() {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("error")) return;
    url.searchParams.delete("error");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, []);
  return null;
}
