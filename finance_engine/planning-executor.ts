// Server only. Each request runs in a short-lived Node worker.
// Deploy planning.worker.mjs and engine.ts alongside this module's source
// directory. Next output tracing may omit dynamically located worker files.
// Configure deployment file inclusion or provide a trusted absolute workerPath.
// Use one shared executor per server process to enforce the concurrency bound.
import { existsSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { Worker } from "node:worker_threads";
import type { AllocationPolicy, Assumptions, GoalInput } from "./engine.ts";
import type { allocateGoals, generateTwoPlans, monthlyNeeded, planGoals, portfolioAffordability, reversePlanGoal } from "./engine.ts";

export type PlanningExecutionCode =
  | "CAPACITY_EXCEEDED"
  | "TIMEOUT"
  | "WORKER_START_FAILED"
  | "WORKER_ERROR"
  | "WORKER_EXIT"
  | "INVALID_RESPONSE";

export class PlanningExecutionError extends Error {
  readonly code: PlanningExecutionCode;
  constructor(code: PlanningExecutionCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "PlanningExecutionError";
    this.code = code;
  }
}

export type PlanningExecutorOptions = {
  maxConcurrency?: number;
  timeoutMs?: number;
  // Trusted server configuration only. Useful for custom deployment layouts and tests.
  workerPath?: string;
};

type Request =
  | { operation: "generateTwoPlans"; goals: GoalInput[]; surplus: number; assumptions: Assumptions }
  | { operation: "allocateGoals"; goals: GoalInput[]; surplus: number; assumptions: Assumptions; policy: AllocationPolicy }
  | { operation: "reversePlanGoal"; goal: GoalInput; surplus: number; assumptions: Assumptions }
  | { operation: "monthlyNeeded"; goal: GoalInput; assumptions: Assumptions }
  | { operation: "planGoals" | "portfolioAffordability"; goals: GoalInput[]; surplus: number; assumptions: Assumptions };

function resolveWorkerPath(configuredPath?: string): string {
  if (configuredPath !== undefined) {
    if (!isAbsolute(configuredPath)) throw new RangeError("workerPath must be absolute");
    return configuredPath;
  }
  // Next may run with the repository root or frontend as its working directory.
  const candidates = [
    join(process.cwd(), "finance_engine", "planning.worker.mjs"),
    resolve(process.cwd(), "..", "finance_engine", "planning.worker.mjs"),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error("Planning worker file was not included in the deployment");
  return found;
}

function calculationError(error: { name: string; message: string }): Error {
  if (error.name === "RangeError") return new RangeError(error.message);
  if (error.name === "TypeError") return new TypeError(error.message);
  return new Error(error.message);
}

export function createPlanningExecutor(options: PlanningExecutorOptions = {}) {
  const maxConcurrency = options.maxConcurrency ?? 2;
  const timeoutMs = options.timeoutMs ?? 30_000;
  if (!Number.isSafeInteger(maxConcurrency) || maxConcurrency < 1 || maxConcurrency > 32) {
    throw new RangeError("maxConcurrency must be an integer from 1 to 32");
  }
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2_147_483_647) {
    throw new RangeError("timeoutMs must be a positive supported timer duration");
  }
  if (options.workerPath !== undefined && !isAbsolute(options.workerPath)) {
    throw new RangeError("workerPath must be absolute");
  }
  let active = 0;

  async function execute<T>(request: Request): Promise<T> {
    if (active >= maxConcurrency) {
      throw new PlanningExecutionError("CAPACITY_EXCEEDED", "Planning capacity is exhausted");
    }
    active++;
    let worker: Worker;
    try {
      worker = new Worker(resolveWorkerPath(options.workerPath), {
        // Node 22.6 needs this flag to import the TypeScript engine directly.
        execArgv: ["--experimental-strip-types"],
      });
    } catch (cause) {
      active--;
      throw new PlanningExecutionError("WORKER_START_FAILED", "Could not start the planning worker", { cause });
    }

    return new Promise<T>((resolveResult, rejectResult) => {
      let settled = false;
      const timer = setTimeout(() => {
        finish(new PlanningExecutionError("TIMEOUT", "Planning calculation timed out"));
      }, timeoutMs);

      function finish(error?: Error, result?: T) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        // Hold the slot until the thread has actually stopped.
        function release() {
          active--;
          worker.removeAllListeners();
        }
        void worker.terminate().then(() => {
          release();
          if (error) rejectResult(error);
          else resolveResult(result as T);
        }, (cause: unknown) => {
          // Keep the slot reserved if termination failed while the thread is alive.
          if (worker.threadId === -1) release();
          else worker.once("exit", release);
          rejectResult(new PlanningExecutionError("WORKER_ERROR", "Could not terminate the planning worker", { cause }));
        });
      }

      worker.on("message", (message: unknown) => {
        if (!message || typeof message !== "object" || !("ok" in message)) {
          finish(new PlanningExecutionError("INVALID_RESPONSE", "Invalid planning worker response"));
          return;
        }
        if (message.ok === true && "result" in message) {
          finish(undefined, message.result as T);
        } else if (message.ok === false && "error" in message && message.error
          && typeof message.error === "object" && "name" in message.error && "message" in message.error
          && typeof message.error.name === "string" && typeof message.error.message === "string") {
          finish(calculationError({ name: message.error.name, message: message.error.message }));
        } else {
          finish(new PlanningExecutionError("INVALID_RESPONSE", "Invalid planning worker response"));
        }
      });
      worker.on("error", (cause) => {
        finish(new PlanningExecutionError("WORKER_ERROR", "Planning worker failed", { cause }));
      });
      worker.on("exit", (code) => {
        if (!settled) finish(new PlanningExecutionError("WORKER_EXIT", `Planning worker exited before responding (code ${code})`));
      });
      try {
        worker.postMessage(request);
      } catch (cause) {
        finish(new PlanningExecutionError("WORKER_ERROR", "Could not send the planning request", { cause }));
      }
    });
  }

  return {
    get activeCount() { return active; },
    generateTwoPlans(goals: GoalInput[], surplus: number, assumptions: Assumptions) {
      return execute<ReturnType<typeof generateTwoPlans>>({ operation: "generateTwoPlans", goals, surplus, assumptions });
    },
    reversePlanGoal(goal: GoalInput, surplus: number, assumptions: Assumptions) {
      return execute<ReturnType<typeof reversePlanGoal>>({ operation: "reversePlanGoal", goal, surplus, assumptions });
    },
    monthlyNeeded(goal: GoalInput, assumptions: Assumptions) {
      return execute<ReturnType<typeof monthlyNeeded>>({ operation: "monthlyNeeded", goal, assumptions });
    },
    planGoals(goals: GoalInput[], surplus: number, assumptions: Assumptions) {
      return execute<ReturnType<typeof planGoals>>({ operation: "planGoals", goals, surplus, assumptions });
    },
    allocateGoals(goals: GoalInput[], surplus: number, assumptions: Assumptions, policy: AllocationPolicy) {
      return execute<ReturnType<typeof allocateGoals>>({ operation: "allocateGoals", goals, surplus, assumptions, policy });
    },
    portfolioAffordability(goals: GoalInput[], surplus: number, assumptions: Assumptions) {
      return execute<ReturnType<typeof portfolioAffordability>>({ operation: "portfolioAffordability", goals, surplus, assumptions });
    },
  };
}

const sharedExecutor = createPlanningExecutor();
export const generateTwoPlansAsync = sharedExecutor.generateTwoPlans;
export const allocateGoalsAsync = sharedExecutor.allocateGoals;
export const reversePlanGoalAsync = sharedExecutor.reversePlanGoal;
export const monthlyNeededAsync = sharedExecutor.monthlyNeeded;
export const planGoalsAsync = sharedExecutor.planGoals;
export const portfolioAffordabilityAsync = sharedExecutor.portfolioAffordability;