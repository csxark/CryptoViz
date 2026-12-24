"use client";

import { useEffect, useRef } from "react";

import {
  APP_RELEASE_VERSION,
  SERVICE_WORKER_CACHE_PREFIX,
} from "@/lib/offline/release";
import {
  checkServiceWorkerCompatibility,
  registerServiceWorker,
  requestServiceWorkerUpdate,
  waitForControllerChange,
} from "@/lib/offline/serviceWorkerProtocol";

const SW_RELOAD_GUARD_KEY = "cryptoviz_sw_reload_attempted_for";

function hasAttemptedReloadForRelease(releaseVersion: string): boolean {
  try {
    return window.sessionStorage.getItem(SW_RELOAD_GUARD_KEY) === releaseVersion;
  } catch {
    return false;
  }
}

function markReloadAttemptedForRelease(releaseVersion: string): void {
  try {
    window.sessionStorage.setItem(SW_RELOAD_GUARD_KEY, releaseVersion);
  } catch {
    // sessionStorage may be unavailable
  }
}

function clearReloadAttempted(): void {
  try {
    window.sessionStorage.removeItem(SW_RELOAD_GUARD_KEY);
  } catch {
    // sessionStorage may be unavailable
  }
}

async function cleanupDevelopmentServiceWorkers(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations.map((registration) => registration.unregister()),
  );

  if ("caches" in window) {
    const cacheNames = await window.caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => name.startsWith(SERVICE_WORKER_CACHE_PREFIX))
        .map((name) => window.caches.delete(name)),
    );
  }
}

export default function ServiceWorkerIntegrity() {
  const reloadAttempted = useRef(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "test") {
      return;
    }

    let cancelled = false;

    const verifyWorker = async () => {
      try {
        // Avoid caching dev chunks/HTML or triggering reload loops on localhost dev servers.
        if (process.env.NODE_ENV !== "production") {
          await cleanupDevelopmentServiceWorkers();
          clearReloadAttempted();
          return;
        }

        const registration = await registerServiceWorker();
        if (!registration || cancelled) {
          return;
        }

        const result = await checkServiceWorkerCompatibility();
        if (cancelled) {
          return;
        }

        if (result.compatible) {
          clearReloadAttempted();
          return;
        }

        if (
          reloadAttempted.current ||
          hasAttemptedReloadForRelease(APP_RELEASE_VERSION)
        ) {
          console.warn(
            "[CryptoViz] Service worker mismatch persists after reload; skipping automatic reload to prevent a loop.",
            result.version,
          );
          return;
        }

        reloadAttempted.current = true;
        markReloadAttemptedForRelease(APP_RELEASE_VERSION);
        console.warn(
          "[CryptoViz] Service worker/client version mismatch.",
          result.version,
        );

        await registration.update();
        requestServiceWorkerUpdate(registration);
        await waitForControllerChange();

        if (!cancelled) {
          window.location.reload();
        }
      } catch (error) {
        console.warn("[CryptoViz] Unable to verify service worker.", error);
      }
    };

    void verifyWorker();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
