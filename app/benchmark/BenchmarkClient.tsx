"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Breadcrumbs from '../../components/layout/Breadcrumbs'

import type {
  BenchmarkResult,
  BenchmarkSession,
  DeviceInfo,
  ScalingBenchmarkResult,
} from "@/types/benchmark";
import { BenchmarkEngine, isWebCryptoSupported, SCALING_PAYLOAD_SIZES, runScalingBenchmark, estimateComplexity } from "@/lib/utils/benchmark";
import { getDeviceInfo } from "@/lib/utils/deviceInfo";
import { useCipherWorker } from "@/hooks/useCipherWorker";
import {
  addBenchmarkSession,
  loadBenchmarkHistory,
  saveBenchmarkHistory,
  loadScalingHistory,
  saveScalingHistory,
  addScalingResult,
} from "@/lib/utils/benchmarkHistory";
import dynamic from 'next/dynamic'
import AlgorithmSelector from "@/components/benchmark/AlgorithmSelector";
import BenchmarkControls from "@/components/benchmark/BenchmarkControls";
import PerformanceMetrics from "@/components/benchmark/PerformanceMetrics";
const ComparisonChart = dynamic(() => import('@/components/benchmark/ComparisonChart'), {
  ssr: false,
  loading: () => <div className="h-96 flex items-center justify-center rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"><p className="text-zinc-500 dark:text-zinc-400">Loading chart components...</p></div>
});
const ThroughputScalingChart = dynamic(() => import('@/components/benchmark/ThroughputScalingChart'), {
  ssr: false,
  loading: () => <div className="h-96 flex items-center justify-center rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"><p className="text-zinc-500 dark:text-zinc-400">Loading scaling chart...</p></div>
});
import CpuInformationPanel from "@/components/benchmark/CpuInformationPanel";
import DeviceInfoDisplay from "@/components/benchmark/DeviceInfoDisplay";
import ExportButton from "@/components/benchmark/ExportButton";
import CategoryTabs from "@/components/benchmark/CategoryTabs";
import BenchmarkHistory from "@/components/benchmark/BenchmarkHistory";
import WorkspaceLayout from "@/components/layout/WorkspaceLayout";
import { CIPHER_REGISTRY } from "@/lib/cipher/registry";

type Category = "all" | "classical" | "symmetric" | "asymmetric" | "hash";
const average = (values: number[]) =>
  values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : 0;

const getBenchmarkParams = (
  cipherId: string,
  category: string,
  inputSize: number,
  defaultKey: string,
): { input: string; key: string; options: Record<string, unknown> } => {
  const input = BenchmarkEngine.generateInput(inputSize);
  let key = "";
  let options: Record<string, unknown> = {};

  switch (cipherId) {
    case "otp":
      key = BenchmarkEngine.generateInput(inputSize);
      break;
    case "caesar":
      key = Math.floor(Math.random() * 25 + 1).toString();
      break;
    case "railfence":
      key = Math.floor(Math.random() * 8 + 3).toString();
      break;
    case "rot13":
      key = "";
      break;
    case "aes":
      key = BenchmarkEngine.generateKey(32);
      break;
    case "des":
      key = BenchmarkEngine.generateKey(16);
      break;
    case "3des":
      key = BenchmarkEngine.generateKey(32);
      break;
    case "rsa":
    case "dh":
      options = { mode: "real" };
      key = defaultKey;
      break;
    case "ecc":
      key = BenchmarkEngine.generateKey(64);
      break;
    case "bcrypt":
      options = { rounds: 4 };
      key = defaultKey;
      break;
    default:
      key = category === "hash" ? "" : defaultKey;
  }

  return { input, key, options };
};

export default function BenchmarkClient() {
  const [activeCipherId, setActiveCipherId] = useState<string | undefined>(undefined);
  const [selectedAlgorithms, setSelectedAlgorithms] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlAlgorithms = params.get("algorithms");
    if (!urlAlgorithms) return;
    const parsed = urlAlgorithms
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (parsed.length > 0) {
      setSelectedAlgorithms(parsed);
      setActiveCipherId(parsed[0]);
    }
  }, []);
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");
  const [inputSize, setInputSize] = useState(1024);
  const [iterations, setIterations] = useState(100);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [session, setSession] = useState<BenchmarkSession | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [history, setHistory] = useState<BenchmarkSession[]>([]);
  const [selectedHistoryIds, setSelectedHistoryIds] = useState<string[]>([]);
  const [chartType, setChartType] = useState<"bar" | "line" | "scatter">("bar");
  const [error, setError] = useState<string | null>(null);
  const [progressMessage, setProgressMessage] = useState("");
  const [webCryptoAvailable, setWebCryptoAvailable] = useState<boolean>(false);
  const [scalingResults, setScalingResults] = useState<ScalingBenchmarkResult[]>([]);
  const [showScalingChart, setShowScalingChart] = useState(false);
  const { runCipher } = useCipherWorker();

  useEffect(() => {
    setDeviceInfo(getDeviceInfo());
    setHistory(loadBenchmarkHistory());
    setScalingResults(loadScalingHistory());
    setWebCryptoAvailable(isWebCryptoSupported());
  }, []);

  const handleCategoryChange = useCallback((category: Category) => {
    setSelectedCategory(category);
    const filtered = CIPHER_REGISTRY.filter(
      (cipher) => category === "all" || cipher.category === category,
    );
    setSelectedAlgorithms(filtered.map((cipher) => cipher.id).slice(0, 3));
  }, []);

  const storeSession = useCallback((completedSession: BenchmarkSession) => {
    setSession(completedSession);
    setHistory((current) => {
      const next = addBenchmarkSession(current, completedSession);
      saveBenchmarkHistory(next);
      return next;
    });
  }, []);

  const handleBenchmarkStart = useCallback(async () => {
    if (!selectedAlgorithms.length) {
      setError("Please select at least one algorithm to benchmark");
      return;
    }

    setIsRunning(true);
    setError(null);
    setResults([]);
    setProgressMessage("");

    try {
      const benchmarkResults: BenchmarkResult[] = [];

      for (let index = 0; index < selectedAlgorithms.length; index += 1) {
        const cipherId = selectedAlgorithms[index];
        const cipherDef = CIPHER_REGISTRY.find(
          (cipher) => cipher.id === cipherId,
        );
        if (!cipherDef) continue;

        setProgressMessage(
          `Benchmarking ${index + 1}/${selectedAlgorithms.length}: ${cipherDef.name}...`,
        );

        const cipherMeasurements: number[] = [];
        const workerMeasurements: number[] = [];
        const { input, key, options } = getBenchmarkParams(
          cipherId,
          cipherDef.category,
          inputSize,
          cipherDef.defaultKey,
        );

        try {
          await runCipher("encrypt", cipherId, input, key, {
            ...options,
            bypassCache: true,
          });
        } catch {
          // Warm-up failures are handled by the measured iterations.
        }

        for (let iteration = 0; iteration < iterations; iteration += 1) {
          const workerStart = performance.now();

          try {
            const result = await runCipher("encrypt", cipherId, input, key, {
              ...options,
              bypassCache: true,
            });
            const workerDuration = performance.now() - workerStart;

            cipherMeasurements.push(BenchmarkEngine.measureCipherTime(result));
            workerMeasurements.push(workerDuration);
          } catch (iterationError) {
            console.error(
              `Iteration ${iteration + 1} failed for ${cipherId}:`,
              iterationError,
            );
          }
        }

        if (cipherMeasurements.length) {
          benchmarkResults.push({
            ...BenchmarkEngine.createBenchmarkResult(
              cipherId,
              cipherMeasurements,
              inputSize,
              cipherMeasurements.length,
            ),
            workerExecutionTime: average(workerMeasurements),
          });
        } else {
          setError(
            (current) =>
              `${current ?? ""}No successful measurements for ${cipherDef.name}. `,
          );
        }

        await new Promise((resolve) => setTimeout(resolve, 200));
      }

      const renderStart = performance.now();
      setResults(benchmarkResults);

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });

      const renderTime = performance.now() - renderStart;
      const finalResults = benchmarkResults.map((result) => ({
        ...result,
        renderTime,
      }));
      const completedSession: BenchmarkSession = {
        id: `session-${Date.now()}`,
        timestamp: new Date(),
        deviceInfo: deviceInfo ?? getDeviceInfo(),
        results: finalResults,
        inputSize,
        iterations,
        selectedAlgorithms: [...selectedAlgorithms],
      };

      setResults(finalResults);
      storeSession(completedSession);
    } finally {
      setProgressMessage("");
      setIsRunning(false);
    }
  }, [
    deviceInfo,
    inputSize,
    iterations,
    runCipher,
    selectedAlgorithms,
    storeSession,
  ]);

  const clearHistory = () => {
    saveBenchmarkHistory([]);
    setHistory([]);
    setSelectedHistoryIds([]);
  };

  const handleScalingBenchmarkStart = useCallback(async () => {
    if (!selectedAlgorithms.length) {
      setError("Please select at least one algorithm to benchmark");
      return;
    }

    setIsRunning(true);
    setError(null);
    setScalingResults([]);
    setShowScalingChart(true);
    setProgressMessage("");

    try {
      const scalingBenchmarkResults: ScalingBenchmarkResult[] = [];
      const payloadSizes = SCALING_PAYLOAD_SIZES.map((s) => s.value);

      for (let index = 0; index < selectedAlgorithms.length; index += 1) {
        const cipherId = selectedAlgorithms[index];
        const cipherDef = CIPHER_REGISTRY.find(
          (cipher) => cipher.id === cipherId,
        );
        if (!cipherDef) continue;

        setProgressMessage(
          `Scaling benchmark ${index + 1}/${selectedAlgorithms.length}: ${cipherDef.name}...`,
        );

        try {
          const scalingData = await runScalingBenchmark(
            cipherId,
            payloadSizes,
            Math.max(10, Math.floor(iterations / 10)), // Use fewer iterations for scaling to save time
            runCipher,
            getBenchmarkParams,
            (current, total, currentSize) => {
              const sizeFormatted = currentSize >= 1024 * 1024
                ? `${(currentSize / (1024 * 1024)).toFixed(1)} MB`
                : currentSize >= 1024
                ? `${(currentSize / 1024).toFixed(0)} KB`
                : `${currentSize} B`;
              setProgressMessage(
                `Scaling benchmark ${index + 1}/${selectedAlgorithms.length}: ${cipherDef.name} - ${current}/${total} (${sizeFormatted})...`,
              );
            },
          );

          if (scalingData.length > 0) {
            const estimatedComplexity = estimateComplexity(scalingData);
            const scalingResult: ScalingBenchmarkResult = {
              cipherId,
              cipherName: cipherDef.name,
              category: cipherDef.category,
              results: scalingData,
              estimatedComplexity,
              timestamp: new Date(),
            };
            scalingBenchmarkResults.push(scalingResult);
          }
        } catch (cipherError) {
          console.error(`Scaling benchmark failed for ${cipherId}:`, cipherError);
          setError(
            (current) =>
              `${current ?? ""}Scaling benchmark failed for ${cipherDef.name}. `,
          );
        }

        // Yield to event loop
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      setScalingResults(scalingBenchmarkResults);

      // Save to history
      setScalingResults((current) => {
        const next = scalingBenchmarkResults.reduce(
          (acc, result) => addScalingResult(acc, result),
          current,
        );
        saveScalingHistory(next);
        return next;
      });
    } finally {
      setProgressMessage("");
      setIsRunning(false);
    }
  }, [selectedAlgorithms, iterations, runCipher]);

  return (
    <WorkspaceLayout activeCipherId={activeCipherId}>
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Reference" }, { label: "Performance Benchmark" }]} />
        <header className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Browser Capability & Performance Benchmark
              </h1>
              <p className="text-zinc-600 dark:text-zinc-400">
                Compare cipher time, worker round-trip time, rendering cost, and
                hardware WebCrypto capabilities.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">WebCrypto API:</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  webCryptoAvailable
                    ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
                    : "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
                }`}
              >
                {webCryptoAvailable ? "Hardware Accelerated" : "JS Fallback"}
              </span>
            </div>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/40 dark:bg-red-900/20"
          >
            <div className="flex gap-3">
              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-red-500 dark:text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h3 className="text-sm font-bold text-red-800 dark:text-red-200">Benchmark Error</h3>
                <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}
        {progressMessage && (
          <div
            role="status"
            className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-800 dark:border-teal-900 dark:bg-teal-900/20 dark:text-teal-200"
          >
            {progressMessage}
          </div>
        )}

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
            Algorithm Categories
          </h2>
          <CategoryTabs
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
            Select Algorithms to Benchmark
          </h2>
          <AlgorithmSelector
            selectedAlgorithms={selectedAlgorithms}
            onSelectionChange={setSelectedAlgorithms}
            category={selectedCategory === "all" ? null : selectedCategory}
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
            Benchmark Configuration
          </h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <BenchmarkControls
              inputSize={inputSize}
              iterations={iterations}
              isRunning={isRunning}
              onInputSizeChange={setInputSize}
              onIterationsChange={setIterations}
              onBenchmarkStart={handleBenchmarkStart}
              onScalingBenchmarkStart={handleScalingBenchmarkStart}
              enableScaling={true}
            />
            {deviceInfo && (
              <div className="space-y-6">
                <CpuInformationPanel
                  deviceInfo={session?.deviceInfo ?? deviceInfo}
                />
                <DeviceInfoDisplay
                  deviceInfo={session?.deviceInfo ?? deviceInfo}
                />
              </div>
            )}
          </div>
        </section>

        {results.length > 0 && (
          <>
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
                  Performance Metrics
                </h2>
                <ExportButton results={results} session={session} />
              </div>
              <PerformanceMetrics results={results} />
            </section>

            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
                  Performance Visualization
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(["bar", "line", "scatter"] as const).map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setChartType(type)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                        chartType === type
                          ? "bg-teal-600 text-white"
                          : "border border-zinc-200 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {type} chart
                    </button>
                  ))}
                </div>
              </div>
              <ComparisonChart results={results} chartType={chartType} />
            </section>
          </>
        )}

        {scalingResults.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
                Payload Scaling Analysis
              </h2>
              <button
                type="button"
                onClick={() => setShowScalingChart(!showScalingChart)}
                className="rounded-lg px-4 py-2 text-sm font-medium border border-zinc-200 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
              >
                {showScalingChart ? 'Hide' : 'Show'} Scaling Chart
              </button>
            </div>
            {showScalingChart && <ThroughputScalingChart results={scalingResults} />}
          </section>
        )}

        {!results.length && !isRunning && (
          <div className="rounded-lg border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Ready to benchmark?
            </h2>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Select algorithms and start a run.
            </p>
          </div>
        )}

        <BenchmarkHistory
          sessions={history}
          selectedIds={selectedHistoryIds}
          onSelectedIdsChange={setSelectedHistoryIds}
          onClear={clearHistory}
        />

        <section
          aria-labelledby="benchmark-methodology-heading"
          className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/40 space-y-4"
        >
          <div className="space-y-2">
            <h2
              id="benchmark-methodology-heading"
              className="text-lg font-semibold text-zinc-900 dark:text-white"
            >
              Benchmark Methodology & Related Tools
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              CryptoViz benchmarks execute locally inside your browser using dedicated Web Workers and optional WebCrypto hardware acceleration. Compare throughput, latency, memory pressure, and payload scaling across symmetric ciphers, hash functions, and public-key primitives without transmitting sensitive inputs.
            </p>
          </div>
          <nav aria-label="Related cryptography tools" className="flex flex-wrap gap-3 text-sm font-medium">
            <Link href="/compare/" className="text-teal-600 hover:underline dark:text-teal-400">
              Compare Algorithms Side-by-Side
            </Link>
            <Link href="/visualizer/aes/" className="text-teal-600 hover:underline dark:text-teal-400">
              AES Encryption Visualizer
            </Link>
            <Link href="/visualizer/chacha20/" className="text-teal-600 hover:underline dark:text-teal-400">
              ChaCha20 Visualizer
            </Link>
            <Link href="/visualizer/sha256/" className="text-teal-600 hover:underline dark:text-teal-400">
              SHA-256 Hashing Visualizer
            </Link>
            <Link href="/visualizer/rsa/" className="text-teal-600 hover:underline dark:text-teal-400">
              RSA Algorithm Visualizer
            </Link>
            <Link href="/advisor/" className="text-teal-600 hover:underline dark:text-teal-400">
              Algorithm Advisor
            </Link>
          </nav>
        </section>
      </div>
    </WorkspaceLayout>
  );
}