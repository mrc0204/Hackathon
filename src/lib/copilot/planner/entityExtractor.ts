import { detectIntent } from "../intent/detector";

export function extractEntities(
  message: string,
  history?: { role: string; content: string }[]
): any {
  const result = detectIntent(message, history);
  return result.entities;
}
