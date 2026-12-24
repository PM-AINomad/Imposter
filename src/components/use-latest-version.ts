import { useEffect } from "react";

import { VERSION } from "@/lib/version";

const RELOADED_KEY = "imposter-reloaded-for";

/**
 * A home-screen app or an open tab can stay in memory for days. While a screen
 * using this is showing, coming back to the game loads any newer version. Only
 * the home screen uses it, so a game in progress is never interrupted.
 */
export function useLatestVersion() {
  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch("/api/version", { cache: "no-store" });
        const { version } = (await response.json()) as { version?: string };
        // At most one reload per version, so a slow rollout cannot cause a loop.
        if (!version || version === VERSION || sessionStorage.getItem(RELOADED_KEY) === version) return;
        sessionStorage.setItem(RELOADED_KEY, version);
        window.location.reload();
      } catch { /* Offline: play the copy we have. */ }
    };
    void check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);
}
