import { detectIntent } from "../intent/detector";
import { IntentResult } from "../types";

export function routeIntent(
  message: string,
  history?: { role: string; content: string }[]
): IntentResult {
  return detectIntent(message, history);
}
