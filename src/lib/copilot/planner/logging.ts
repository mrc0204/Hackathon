export function logAuth(success: boolean) {
  console.log(`[COPILOT AUTH] Verification: ${success}`);
}

export function logApiRequest(message: string, actionType?: string, hasHistory?: boolean) {
  console.log(`[COPILOT API] Request: ${JSON.stringify({ message, action: actionType, hasHistory })}`);
}

export function logDbCall(tool: string, latency: number, success: boolean) {
  console.log(`[COPILOT DB] Tool: ${tool}, Latency: ${latency}ms, Success: ${success}`);
}

export function logLLMCall(intent: string, latency: number, streaming: boolean) {
  console.log(`[COPILOT LLM] Intent: ${intent}, Latency: ${latency}ms, Streaming: ${streaming}`);
}

export function logObservability(msg: string) {
  console.log(`[COPILOT OBSERVABILITY] ${msg}`);
}
