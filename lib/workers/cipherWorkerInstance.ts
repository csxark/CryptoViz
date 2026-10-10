/**
 * Factory for creating the Cipher Web Worker.
 * Kept in lib/workers so the relative URL './cipher.worker.ts' is a direct sibling,
 * allowing Next.js / Turbopack / Webpack to statically bundle the worker.
 */
export function createCipherWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return null;
  }
  try {
    return new Worker(new URL("./cipher.worker.ts", import.meta.url), {
      type: "module",
    });
  } catch (err) {
    console.warn("Failed to create Cipher Worker:", err);
    return null;
  }
}
