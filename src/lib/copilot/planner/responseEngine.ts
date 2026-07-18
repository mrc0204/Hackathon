import { CopilotResponse } from "../types";
import { formatCopilotResponse } from "../formatter/response";

export function buildSuccessResponse(
  type: any,
  message: string,
  metadata: any = {}
): CopilotResponse {
  return formatCopilotResponse(true, type, message, [], metadata);
}

export function buildErrorResponse(
  message: string,
  metadata: any = {}
): CopilotResponse {
  return formatCopilotResponse(false, "error", message, [], metadata);
}
