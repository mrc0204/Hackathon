import { CopilotAction, CopilotResponse } from "../types";
import { formatCopilotResponse } from "../formatter/response";

export function buildConfirmation(
  message: string,
  actions: CopilotAction[],
  metadata: any = {}
): CopilotResponse {
  return formatCopilotResponse(true, "confirmation", message, actions, metadata);
}
