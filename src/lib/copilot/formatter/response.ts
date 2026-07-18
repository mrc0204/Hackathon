import { CopilotResponse, CopilotAction, CopilotIntent } from "../types";

export function formatCopilotResponse(
  success: boolean,
  type: 
    | "text" 
    | "analytics" 
    | "table" 
    | "summary" 
    | "confirmation" 
    | "success" 
    | "error" 
    | "navigation" 
    | "success_action",
  response: string,
  actions: CopilotAction[] = [],
  metadata: any = {}
): CopilotResponse {
  return {
    success,
    type,
    response,
    actions,
    metadata
  };
}
