"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { buildVisualizerPermalink, parseVisualizerPermalink, updateStepInCurrentUrl } from "../../lib/utils/visualizerPermalink";

interface PermalinkControllerProps {
  cipherId: string;
  input: string;
  key: string;
  action: "encrypt" | "decrypt";
  currentStep: number;
  options: Record<string, unknown>;
  onRestore: (state: ReturnType<typeof parseVisualizerPermalink>) => void;
}

export function usePermalinkController({ cipherId, input, key, action, currentStep, options, onRestore }: PermalinkControllerProps) {
  const pendingStepRef = useRef<number | null>(null);

  useEffect(() => {
    const shared = parseVisualizerPermalink(window.location.search);
    pendingStepRef.current = shared.step ?? null;
    onRestore(shared);
  }, [cipherId, onRestore]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const targetUrl = buildVisualizerPermalink(window.location.href, {
        input,
        key,
        direction: cipherId === "dh" ? "encrypt" : action,
        step: currentStep,
        options,
      });
      if (typeof window !== "undefined" && window.location.href !== targetUrl) {
        window.history.replaceState(window.history.state, "", targetUrl);
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [input, key, action, currentStep, cipherId, options]);

  const setStep = (step: number) => {
    const targetUrl = updateStepInCurrentUrl(window.location.href, step);
    if (typeof window !== "undefined" && window.location.href !== targetUrl) {
      window.history.replaceState(window.history.state, "", targetUrl);
    }
  };

  return { pendingStepRef, setStep };
}
