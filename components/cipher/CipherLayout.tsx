"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { CipherDefinition } from "@/lib/cipher/registry";
import type { CipherResult, CipherOptions } from "@/lib/cipher/types";
import type { AnimationSpeed } from "./StepAnimator";
import WhereIsThisUsed from "./WhereIsThisUsed";
import CipherLifecycleBadge from "./CipherLifecycleBadge";
import DataProvenanceBadge from "../ui/DataProvenanceBadge";
import CipherInputPanel from "./CipherInputPanel";
import CipherOptionsPanel from "./CipherOptionsPanel";
import CipherVisualizerHost from "./CipherVisualizerHost";
import { useCipherExecutionController } from "./CipherExecutionController";
import {
  loadConversionHistory,
  saveConversionHistory,
  type ConversionHistoryEntry,
} from "@/lib/utils/conversionHistory";
import { traceToCipherResult, type CipherTraceFile } from "@/lib/utils/cipherTrace";
import { clampStepIndex } from "@/lib/utils/visualizerPermalink";
import { resolveProvenance } from "@/lib/provenance/resolve";
import type { DataProvenanceMetadata } from "@/lib/provenance";
import {
  createStableStepId,
  getScopeAnnotations,
  loadStepAnnotationStore,
  toggleStepBookmark,
  updateStepNote,
  type StepAnnotationStore,
} from "@/lib/utils/stepAnnotations";

const StepAnimator = dynamic(() => import("./StepAnimator"), { ssr: false });
const UniversalCipherDebugger = dynamic(() => import("./UniversalCipherDebugger"), { ssr: false });
const ConversionHistory = dynamic(() => import("./ConversionHistory"), { ssr: false });
const TraceTransferControls = dynamic(() => import("./TraceTransferControls"), { ssr: false });

interface CipherLayoutProps {
  cipher: CipherDefinition;
}

const KEYLESS_CIPHERS = [
  "atbash",
  "rot13",
  "sha256",
  "sha512",
  "md5",
  "xxhash32",
  "bloomfilter",
  "bloom-filter",
] as const;

function getErrorFixHint(message: string): string {
  if (/key is required|missing key|empty key/i.test(message)) {
    return "Enter a valid key in the Cryptographic Key / Shift field, then run the computation again.";
  }
  if (/invert|determinant|coprime|gcd/i.test(message)) {
    return "Choose a key whose value or matrix is invertible under the cipher's modulus (try a different keyword or shift).";
  }
  if (/key length|4-letter|must be \d+|\bbits?\b|\bbytes?\b/i.test(message)) {
    return "Adjust your key length or format to match the cipher's requirements shown in the key field.";
  }
  if (/hex/i.test(message)) {
    return "Check that hexadecimal values contain only 0–9 and A–F characters with even length, or turn off Hex Input for plain text.";
  }
  if (/plaintext|input.*required|empty input|message.*required/i.test(message)) {
    return "Enter text in the Plaintext / Input Message field before running the computation.";
  }
  if (/decrypt|padding|auth|tag|ciphertext|base64/i.test(message)) {
    return "Verify that the ciphertext matches the key, mode, padding, and input format used during encryption.";
  }
  return "Review your input message, key, and options, then run the computation again.";
}

export default function CipherLayout({ cipher }: CipherLayoutProps) {
  const [input, setInput] = useState(cipher.defaultInput);
  const [key, setKey] = useState(cipher.defaultKey);
  const [action, setAction] = useState<"encrypt" | "decrypt">("encrypt");
  const [autoCompute, setAutoCompute] = useState(true);
  const [hexInput, setHexInput] = useState(true);
  const [rounds, setRounds] = useState(4);
  const [demoMode, setDemoMode] = useState(true);
  const [bobSecret, setBobSecret] = useState("15");
  const [aesMode, setAesMode] = useState("ECB");
  const [padding, setPadding] = useState(true);
  const [result, setResult] = useState<CipherResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [animationSpeed, setAnimationSpeed] = useState<AnimationSpeed>(1);
  const [activeTab, setActiveTab] = useState<"result" | "history" | "debugger">("result");
  const [history, setHistory] = useState<ConversionHistoryEntry[]>([]);
  const [annotationStore, setAnnotationStore] = useState<StepAnnotationStore>({ version: 1, scopes: {} });

  const options: CipherOptions = useMemo(
    () => ({
      hexInput,
      rounds,
      demoMode,
      bobSecret,
      aesMode,
      padding: padding ? "pkcs7" : "none",
      autoCompute,
    }),
    [hexInput, rounds, demoMode, bobSecret, aesMode, padding, autoCompute]
  );

  useEffect(() => setAnnotationStore(loadStepAnnotationStore()), []);
  useEffect(() => setHistory(loadConversionHistory(cipher.id)), [cipher.id]);
  const prevCipherIdRef = useRef(cipher.id);
  useEffect(() => {
    if (prevCipherIdRef.current !== cipher.id) {
      prevCipherIdRef.current = cipher.id;
      setInput(cipher.defaultInput);
      setKey(cipher.defaultKey);
      setResult(null);
      setError(null);
      setCurrentStep(0);
      setActiveTab("result");
    }
  }, [cipher.id, cipher.defaultInput, cipher.defaultKey]);

  const { run, loading, workerError } = useCipherExecutionController({
    cipher,
    input,
    key,
    action,
    autoCompute,
    options,
    demoMode,
    onResult: setResult,
    onStepRestore: setCurrentStep,
    onHistory: setHistory,
    onError: setError,
  });

  const handleTraceImport = (trace: CipherTraceFile) => {
    setAutoCompute(false);
    setInput(trace.input);
    setKey(trace.key);
    setAction(trace.direction);
    if (typeof trace.options.hexInput === "boolean") setHexInput(trace.options.hexInput);
    if (typeof trace.options.rounds === "number") setRounds(trace.options.rounds);
    if (typeof trace.options.demoMode === "boolean") setDemoMode(trace.options.demoMode);
    if (typeof trace.options.bobSecret === "string") setBobSecret(trace.options.bobSecret);
    if (typeof trace.options.padding === "boolean") setPadding(trace.options.padding);
    setResult(traceToCipherResult(trace));
    setCurrentStep(0);
    setActiveTab("result");
    setError(null);
  };

  const direction = cipher.id === "dh" ? "encrypt" : action;
  const activeStep = result?.steps?.[currentStep];
  const annotationScope = { cipherId: cipher.id, direction: direction as "encrypt" | "decrypt" };
  const scopeAnnotations = getScopeAnnotations(annotationStore, annotationScope);
  const activeStepId = activeStep ? createStableStepId(activeStep.label, currentStep) : null;
  const activeAnnotation = activeStepId ? scopeAnnotations.find((item) => item.stepId === activeStepId) : undefined;

  const handleStepChange = (next: number) => {
    const safe = clampStepIndex(next, result?.steps?.length ?? 0);
    setCurrentStep(safe);
  };

  const handleCopyStepLink = useCallback(async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // clipboard write ignored
    }
  }, []);

  const activeError = error || workerError;
  const errorFixHint = activeError ? getErrorFixHint(activeError) : null;

  const provenance = resolveProvenance(
    result?.metadata?.provenance ??
      (cipher.id === "dh" || (cipher.id === "rsa" && demoMode)
        ? ({ provenance: "simulated", source: "CryptoViz educational simulation" } as DataProvenanceMetadata)
        : undefined)
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-3 py-4 sm:px-4 sm:py-6 md:px-6 md:py-8 lg:px-8">
      <header className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 md:flex-row md:items-center dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            {cipher.name}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
            {cipher.description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {cipher.id === "csidh" || result?.metadata?.securityWarning ? (
            <span className="rounded-full border border-purple-500/40 bg-purple-500/10 px-2.5 py-0.5 text-xs font-semibold text-purple-600 dark:text-purple-300">
              Pedagogical Simulation
            </span>
          ) : null}
          <CipherLifecycleBadge status={cipher.securityStatus} size="sm" />
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            {cipher.category}
          </span>
        </div>
      </header>

      {cipher.id === "csidh" || result?.metadata?.securityWarning ? (
        <div role="alert" className="rounded-xl border border-purple-500/40 bg-purple-500/10 p-4 text-sm text-purple-900 dark:text-purple-200">
          <p className="font-bold flex items-center gap-2">
            <span>🎓</span> Educational Simulation Disclaimer
          </p>
          <p className="mt-1 leading-relaxed">
            {result?.metadata?.securityWarning ||
              "This visualizer demonstrates CSIDH concepts using a simplified mock integer addition class group action. Real CSIDH requires Montgomery ladder evaluations and Vélu's formulas on supersingular curves over GF(p)."}
          </p>
        </div>
      ) : null}

      {activeError && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
        >
          <p className="font-semibold">Execution Error</p>
          <p className="mt-1">{activeError}</p>
          {errorFixHint && (
            <p className="mt-1.5 text-xs text-red-700 dark:text-red-300/90">
              How to fix: {errorFixHint}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 md:gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <CipherInputPanel
            cipher={cipher}
            input={input}
            cipherKey={key}
            onInputChange={setInput}
            onKeyChange={setKey}
            keylessCiphers={KEYLESS_CIPHERS}
          />
          <CipherOptionsPanel
            cipher={cipher}
            action={action}
            autoCompute={autoCompute}
            hexInput={hexInput}
            rounds={rounds}
            demoMode={demoMode}
            bobSecret={bobSecret}
            aesMode={aesMode}
            padding={padding}
            loading={loading}
            onActionChange={setAction}
            onAutoComputeChange={setAutoCompute}
            onHexInputChange={setHexInput}
            onRoundsChange={setRounds}
            onDemoModeChange={setDemoMode}
            onBobSecretChange={setBobSecret}
            onAesModeChange={setAesMode}
            onPaddingChange={setPadding}
            onRun={() => void run()}
          />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-7">
          <div
            className="flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80"
            role="group"
            aria-label="Cipher result views"
          >
            {(() => {
              const tabs: Array<"result" | "history" | "debugger"> = ["result", "history"];

              if (["aes", "des", "3des", "twofish", "serpent", "camellia", "aria"].includes(cipher.id)) {
                tabs.push("debugger");
              }

              return tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab === tab}
                  className={`flex-1 rounded-md py-1.5 text-center text-xs font-semibold ${
                    activeTab === tab
                      ? "bg-white text-zinc-950 shadow dark:bg-zinc-900 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {tab[0].toUpperCase() + tab.slice(1)}
                </button>
              ));
            })()}
          </div>

          {activeTab === "result" && (
            <>
              <section
                className={`rounded-xl border p-5 shadow-sm ${
                  !loading && activeError
                    ? "border-red-200 bg-red-50/60 dark:border-red-900/60 dark:bg-red-950/20"
                    : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40"
                }`}
                aria-label="Cipher result"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-2xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                    {cipher.category === "hash" ? "Generated Hash Digest" : "Output Result"}
                  </span>
                  <DataProvenanceBadge provenance={provenance} />
                </div>
                <div
                  className={`mt-2 min-h-[48px] overflow-x-auto rounded-lg p-3 text-sm break-all ${
                    !loading && activeError
                      ? "border border-red-200 bg-white/80 font-sans text-red-800 dark:border-red-900/50 dark:bg-zinc-950/50 dark:text-red-300"
                      : "bg-zinc-50 font-mono dark:bg-zinc-950/40"
                  }`}
                >
                  {loading ? (
                    "Computing..."
                  ) : activeError ? (
                    <div className="space-y-1">
                      <p className="font-semibold">{activeError}</p>
                      {errorFixHint && (
                        <p className="text-xs text-red-700 dark:text-red-300/90">
                          How to fix: {errorFixHint}
                        </p>
                      )}
                    </div>
                  ) : result ? (
                    result.output
                  ) : (
                    <span className="italic text-zinc-600 dark:text-zinc-400">No output yet</span>
                  )}
                </div>
              </section>

              {result?.steps?.length ? (
                <section aria-label="Step-by-step trace" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-2xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                      Step-by-Step Mathematical Trace
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        activeStep &&
                        activeStepId &&
                        setAnnotationStore(
                          toggleStepBookmark(annotationStore, annotationScope, activeStepId, activeStep.label)
                        )
                      }
                      className="rounded-md border px-2.5 py-1 text-xs"
                    >
                      {activeAnnotation?.bookmarked ? "Bookmarked ★" : "Bookmark Step"}
                    </button>
                  </div>

                  <StepAnimator
                    steps={result.steps}
                    stepMetadata={
                      "stepMetadata" in result
                        ? (result.stepMetadata as any)
                        : undefined
                    }
                    currentStep={currentStep}
                    onStepChange={handleStepChange}
                    speed={animationSpeed}
                    onSpeedChange={setAnimationSpeed}
                    onCopyStepLink={handleCopyStepLink}
                  />
                </section>
              ) : null}

              <CipherVisualizerHost
                cipherId={cipher.id}
                result={result}
                currentStep={currentStep}
                input={input}
                cipherKey={key}
                options={options}
                onStepChange={handleStepChange}
              />
            </>
          )}

          {activeTab === "history" && (
            <ConversionHistory
              cipherId={cipher.id}
              history={history}
              onHistoryChange={setHistory}
            />
          )}

          {activeTab === "debugger" && result && (
            <UniversalCipherDebugger steps={result.steps} />
          )}
        </div>
      </div>

      <WhereIsThisUsed cipherId={cipher.id} />

      <section
        aria-labelledby="trace-transfer-heading"
        className="mt-4 space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800"
      >
        <div>
          <h2
            id="trace-transfer-heading"
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            Trace Export &amp; Import
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Optional tool for saving or replaying a computation trace locally.
          </p>
        </div>
        <TraceTransferControls
          cipherId={cipher.id}
          direction={direction}
          input={input}
          cipherKey={key}
          options={options}
          result={result}
          onImport={handleTraceImport}
        />
      </section>
    </div>
  );
}
