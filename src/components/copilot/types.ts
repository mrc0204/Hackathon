import { CopilotAction } from "@/lib/copilot/types";

export interface CopilotMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  actions?: CopilotAction[];
}
