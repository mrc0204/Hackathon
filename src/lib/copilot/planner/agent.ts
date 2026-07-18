import { CopilotResponse, CopilotAction } from "../types";
import { queryLLM, queryLLMStream } from "../providers/llm";
import { routeIntent } from "./intentRouter";
import { planWorkflow, executeWorkflowTransaction } from "./workflowEngine";
import { optimizeContext } from "./contextManager";
import { executeReadTools } from "./toolSelector";
import { buildSuccessResponse, buildErrorResponse } from "./responseEngine";
import * as logs from "./logging";

/**
 * Coordinates intent routing, database tool executions, action safety, and LLM providers.
 */
export async function runAgentPlanner(
  client: any,
  message: string,
  confirmedAction?: CopilotAction,
  history?: { role: string; content: string }[]
): Promise<CopilotResponse> {
  const startPlanner = Date.now();

  // 1. Case A: Confirmed Write Actions Execution
  if (confirmedAction) {
    logs.logObservability(`Confirmed action received: ${confirmedAction.type}`);
    const res = await executeWorkflowTransaction(client, confirmedAction);
    logs.logDbCall(confirmedAction.type, res.metadata?.latency || 0, res.success);
    return res;
  }

  // 2. Case B: Plan Normal Query / Intent Route
  const detection = routeIntent(message, history);
  const { intents, category, entities } = detection;

  logs.logApiRequest(message, undefined, !!history);
  logs.logObservability(`Routed intents: ${intents.join(", ")}, Category: ${category}`);

  try {
    if (category === "READ") {
      const startDB = Date.now();
      const results = await executeReadTools(client, intents, entities);
      const dbLatency = Date.now() - startDB;
      logs.logDbCall(intents.join(", "), dbLatency, true);

      // Handle general navigation immediately
      const navItem = results.find((r) => r.intent === "GeneralNavigation");
      if (navItem) {
        logs.logObservability(`Triggering dashboard navigation to tab: ${entities.tab}`);
        return buildSuccessResponse("navigation", `Navigating to the ${entities.tab} section on your dashboard.`, { navigation: navItem.data });
      }

      const combinedContext = optimizeContext(results);
      const systemPrompt = `You are PG Copilot, the AI Operations Assistant for the admin.
Answer the admin query using ONLY the supplied administrative context below.
Always reply professionally, concisely, and operationally.
Context Data:
${combinedContext}`;

      const startLLM = Date.now();
      const llmReply = await queryLLM({
        systemPrompt,
        userPrompt: message,
        intent: intents[0],
        contextData: results[0]?.data
      });
      const llmLatency = Date.now() - startLLM;
      logs.logLLMCall(intents[0], llmLatency, false);

      const responseType = intents.some((i) => ["DashboardSummary", "RevenueReport", "OccupancySummary"].includes(i))
        ? "analytics"
        : "text";

      return buildSuccessResponse(responseType, llmReply, { intents, entities, results });
    }

    // Write & Workflow Categories
    const primaryIntent = intents.find((i) =>
      ["AddResident", "RemoveResident", "UpdateResident", "TransferRoom", "UpdatePayment", "UpdateMenu"].includes(i)
    ) || intents[0];

    logs.logObservability(`Staging workflow plan for intent: ${primaryIntent}`);
    return planWorkflow(client, primaryIntent, entities);
  } catch (err: any) {
    logs.logObservability(`Planner error: ${err.message}`);
    return buildErrorResponse(`Copilot Agent Planner Error: ${err.message}`);
  }
}

/**
 * Async generator supporting progressive streaming text responses.
 */
export async function* runAgentPlannerStream(
  client: any,
  message: string,
  confirmedAction?: CopilotAction,
  history?: { role: string; content: string }[]
): AsyncGenerator<{ done: boolean; text?: string; data?: CopilotResponse }, void, unknown> {
  const startPlanner = Date.now();

  if (confirmedAction) {
    const res = await runAgentPlanner(client, message, confirmedAction, history);
    yield { done: true, data: res };
    return;
  }

  const detection = routeIntent(message, history);
  const { intents, category, entities } = detection;

  if (category !== "READ") {
    yield { done: false, text: "🔄 Staging write operation & checking room vacancies..." };
    const res = await runAgentPlanner(client, message, undefined, history);
    yield { done: true, data: res };
    return;
  }

  try {
    const startDB = Date.now();
    const results = await executeReadTools(client, intents, entities);
    const dbLatency = Date.now() - startDB;
    logs.logDbCall(intents.join(", "), dbLatency, true);

    const navItem = results.find((r) => r.intent === "GeneralNavigation");
    if (navItem) {
      const res = buildSuccessResponse("navigation", `Navigating to the ${entities.tab} section on your dashboard.`, { navigation: navItem.data });
      yield { done: true, data: res };
      return;
    }

    const combinedContext = optimizeContext(results);
    const systemPrompt = `You are PG Copilot, the AI Operations Assistant for the admin.
Answer the admin query using ONLY the supplied administrative context below.
Always reply professionally, concisely, and operationally.
Context Data:
${combinedContext}`;

    const startLLM = Date.now();
    let fullResponse = "";

    for await (const chunk of queryLLMStream({
      systemPrompt,
      userPrompt: message,
      intent: intents[0],
      contextData: results[0]?.data
    })) {
      fullResponse += chunk;
      yield { done: false, text: chunk };
    }

    const llmLatency = Date.now() - startLLM;
    logs.logLLMCall(intents[0], llmLatency, true);
    logs.logObservability(`Stream complete. Total time: ${Date.now() - startPlanner}ms`);

    const responseType = intents.some((i) => ["DashboardSummary", "RevenueReport", "OccupancySummary"].includes(i))
      ? "analytics"
      : "text";

    const finalResponse = buildSuccessResponse(responseType, fullResponse, { intents, entities, results });
    yield { done: true, data: finalResponse };
  } catch (err: any) {
    logs.logObservability(`Stream failure: ${err.message}`);
    const errRes = buildErrorResponse(`Copilot Agent Stream Error: ${err.message}`);
    yield { done: true, data: errRes };
  }
}
