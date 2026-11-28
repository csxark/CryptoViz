/**
 * Cipher Web Worker.
 * Handles heavy cryptographic operations off the main thread with lazy-loaded cipher modules.
 * @see CLAUDE.md
 */


import { getDispatcher } from "./cipher-dispatcher";
import {
  validateWorkload,
  resolveWorkloadLimits,
  validateTraceStepCount,
} from "../security/workloadLimits";
import { CipherError, validateInput } from "../utils/errors";
import type { WorkerRequest, WorkerResponse } from "../../types/worker";
import type { CipherResult } from "../cipher/types";
import { CIPHER_REGISTRY } from "../cipher/registry";
import { assertValidCipherParameters } from "../cipher/parameterValidation";import {
  encodeCipherSteps,
  WORKER_STEP_TRANSFER_THRESHOLD,
} from "./stepTransfer";



const workerScope = self as unknown as Worker & typeof globalThis;

type WorkerRequestMessage = WorkerRequest | Uint8Array;

let activeJobs = 0;

const cancelledJobs = new Set<string>();

function isJobCancelled(jobId: string): boolean {
  return cancelledJobs.has(jobId);
}

function markJobCancelled(jobId: string): void {
  cancelledJobs.add(jobId);
}

function clearJobCancellation(jobId: string): void {
  cancelledJobs.delete(jobId);
}
function isWorkerRequest(value: unknown): value is WorkerRequest {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<WorkerRequest>;
  const payload = candidate.payload as Partial<WorkerRequest["payload"]> | undefined;

  const type = (candidate.type as unknown) as string;
  const payloadType = (payload?.type as unknown) as string;

  return (
    type === "EXECUTE" &&
    (payloadType === "encrypt" || payloadType === "decrypt") &&
    typeof candidate.requestId === "string" &&
    !!payload &&
    typeof payload.cipherId === "string" &&
    typeof payload.input === "string" &&
    (typeof payload.key === "string" || payload.key === undefined)
  );
}

function decodeWorkerRequest(data: unknown): WorkerRequest {
  if (data instanceof Uint8Array || data instanceof ArrayBuffer || (typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(data))) {
    const decoder = new TextDecoder();
    const view = data instanceof ArrayBuffer ? new Uint8Array(data) : (data as Uint8Array);
    const decoded = decoder.decode(view);
    return JSON.parse(decoded) as WorkerRequest;
  }

  return data as WorkerRequest;
}

function toErrorDetails(error: unknown): {
  code?: import("../utils/errors").CipherErrorCode | "INVALID_WORKER_MESSAGE";
  message: string;
  details?: unknown;
  remediation?: string;
} {
  if (error instanceof CipherError) {
    return {
      code: error.code as any,
      message: error.message,
      details: error.details,
      remediation: error.remediation,
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: String(error) };
}
workerScope.addEventListener(
  "message",
  async (event: MessageEvent<WorkerRequestMessage>) => {
    const startTime = performance.now();
    let requestId = "unknown";
    let jobStarted = false;

    if (
      !(event.data instanceof Uint8Array) &&
      (event.data?.type as any) === "CANCEL" &&
      typeof event.data.jobId === "string"
    ) {
      markJobCancelled(event.data.jobId);
      return;
    }

    try {      const request = decodeWorkerRequest(event.data);
requestId = request.requestId;

if (request.jobId && isJobCancelled(request.jobId)) {
  throw new DOMException(
    "The user aborted the request.",
    "AbortError",
  );
}
      if (!isWorkerRequest(request)) {
        throw new CipherError(
          "INVALID_WORKER_MESSAGE" as any,
          "Invalid cipher worker request.",
        );
      }

      const { type, payload } = request;
const { cipherId, input, key, options } = payload;

const cipherDefinition = CIPHER_REGISTRY.find(
  (definition) => definition.id === cipherId,
);

if (!cipherDefinition) {
  throw new CipherError(
    "ALGORITHM_UNSUPPORTED",
    `Unsupported cipher ID: ${cipherId}`,
  );
}
      // The worker is a trust boundary too. Never rely solely on the UI hook
      // to enforce resource limits because callers can post directly to it.
      const limits = resolveWorkloadLimits("cipher", cipherId);

      const validation = validateWorkload({
        operation: "cipher",
        cipherId,
        input,
        key,
        options,
        concurrentJobs: activeJobs + 1,
      });

      if (!validation.valid) {
        const failure = validation.failure!;
        throw new CipherError(failure.code, failure.message);
      }

      // Keep the legacy cipher-level input contract in addition to workload
      // limits. The workload limit protects resource usage; this protects the
      // semantic input contract.
      validateInput(input);

      if (typeof key !== "string" && typeof key !== "undefined") {
        throw new CipherError("INVALID_KEY", "Key must be a string.");
      }
      const safeKey = typeof key === "string" ? key : "";

      if (
        options !== undefined &&
        (typeof options !== "object" ||
          options === null ||
          Array.isArray(options))
      ) {
        throw new CipherError(
          "INVALID_INPUT",
          "Cipher options must be an object.",
        );
      }

      assertValidCipherParameters(
        cipherDefinition,
        input,
        safeKey,
        options ?? {},
      );

      activeJobs += 1;      jobStarted = true;

      const dispatcher = await getDispatcher(cipherId);
      const handler = payload.type === "encrypt" ? dispatcher.encrypt : dispatcher.decrypt;
const result = (await handler(input, safeKey, options)) as CipherResult;

if (request.jobId && isJobCancelled(request.jobId)) {
  throw new DOMException(
    "The user aborted the request.",
    "AbortError",
  );
}

if (!result || typeof result !== "object") {        throw new CipherError(
          "INVALID_INPUT",
          "Cipher implementation returned an invalid result.",
        );
      }

      const traceValidation = validateTraceStepCount(result.steps, limits);
      if (!traceValidation.valid) {
        const failure = traceValidation.failure!;
        throw new CipherError(failure.code, failure.message);
      }

      const durationMs = performance.now() - startTime;

      if (durationMs > limits.maxDurationMs) {
        throw new CipherError(
          "WORKLOAD_DURATION_LIMIT",
          `This operation exceeded its ${limits.maxDurationMs}ms execution budget.`,
        );
      }

const traceSteps = result.steps ?? [];
const useTransfer = traceSteps.length >= WORKER_STEP_TRANSFER_THRESHOLD;

let stepsBuffer: ArrayBuffer | undefined;
if (useTransfer) {
  const encoded = encodeCipherSteps(traceSteps);
  stepsBuffer = encoded.buffer as ArrayBuffer;
}

const response: WorkerResponse = {
  requestId,
  success: true,
  payload: {
    result: useTransfer ? { ...result, steps: [] } : result,
    ...(stepsBuffer ? { stepsBuffer } : {}),
  },
  timings: { durationMs },
};

if (stepsBuffer) {
  workerScope.postMessage(response, [stepsBuffer]);
} else {
  workerScope.postMessage(response);
}    } catch (error: unknown) {
      const durationMs = performance.now() - startTime;
const { code, message, details, remediation } =
  toErrorDetails(error);
      const response: WorkerResponse = {
        requestId,
        success: false,
payload: {
  error: message,
  errorCode: code,
  errorMessage: message,
  errorDetails: details,
  remediation,
},        timings: { durationMs },
      };

      workerScope.postMessage(response);
    } finally {
      if (jobStarted) {
        activeJobs = Math.max(0, activeJobs - 1);
      }
      if (requestId !== "unknown") {
        clearJobCancellation(requestId);
      }
    }
  },
);
