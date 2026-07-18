import { buildCopilotContext } from "../context/builder";
import { CopilotIntent } from "../types";

export function optimizeContext(results: { intent: CopilotIntent; data: any; success?: boolean; error?: string | null }[]): string {
  let combinedContext = "Administrative Context:\n";
  results.forEach((res) => {
    if (res.success === false && res.error) {
      combinedContext += `Database Error for ${res.intent}: ${res.error}\n\n`;
    } else {
      combinedContext += buildCopilotContext(res.intent, res.data) + "\n\n";
    }
  });
  return combinedContext.trim();
}
