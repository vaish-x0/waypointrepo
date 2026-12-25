// Node worker entry point. The exact engine remains the source of all calculations.
import { parentPort } from "node:worker_threads";
import { allocateGoals, generateTwoPlans, monthlyNeeded, planGoals, portfolioAffordability, reversePlanGoal } from "./engine.ts";

if (!parentPort) throw new Error("Planning worker requires a parent port");

parentPort.once("message", (request) => {
  try {
    let result;
    switch (request.operation) {
      case "generateTwoPlans":
        result = generateTwoPlans(request.goals, request.surplus, request.assumptions);
        break;
      case "reversePlanGoal":
        result = reversePlanGoal(request.goal, request.surplus, request.assumptions);
        break;
      case "monthlyNeeded":
        result = monthlyNeeded(request.goal, request.assumptions);
        break;
      case "planGoals": {
        const planned = planGoals(request.goals, request.surplus, request.assumptions);
        // The synchronous engine sorts by priority. The async interface returns
        // the same rows in the caller's original order.
        const byId = new Map(planned.map((goal) => [goal.id, goal]));
        result = request.goals.map((goal) => byId.get(goal.id));
        break;
      }
      case "allocateGoals":
        result = allocateGoals(request.goals, request.surplus, request.assumptions, request.policy);
        break;
      case "portfolioAffordability":
        result = portfolioAffordability(request.goals, request.surplus, request.assumptions);
        break;
      default:
        throw new RangeError("Unknown planning operation");
    }
    parentPort.postMessage({ ok: true, result });
  } catch (error) {
    parentPort.postMessage({
      ok: false,
      error: {
        name: error instanceof Error ? error.name : "Error",
        message: error instanceof Error ? error.message : String(error),
      },
    });
  } finally {
    parentPort.close();
  }
});