export interface ChatMessage {
  role: "user" | "model" | "assistant" | "system";
  text?: string;
  content?: string;
  parts?: Array<{ text: string }>;
}

export type UserIntent =
  | "menu"
  | "rooms"
  | "pricing"
  | "facilities"
  | "rules"
  | "visitor_policy"
  | "contact"
  | "navigation"
  | "unsupported";

export type AdminIntent =
  | "residents"
  | "revenue"
  | "occupancy"
  | "payments"
  | "analytics"
  | "dashboard_summary"
  | "rooms"
  | "unsupported";

export interface RetrievalResult {
  intent: UserIntent | AdminIntent;
  data: any;
}
