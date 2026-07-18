export type CopilotIntent =
  | "DashboardSummary"
  | "RevenueReport"
  | "OccupancySummary"
  | "AvailableRooms"
  | "OccupiedRooms"
  | "PendingPayments"
  | "ResidentSearch"
  | "RoomSearch"
  | "MenuSearch"
  | "AddResident"
  | "RemoveResident"
  | "UpdateResident"
  | "TransferRoom"
  | "UpdatePayment"
  | "UpdateMenu"
  | "GeneralNavigation"
  | "UnknownIntent"
  | "ListAllResidents"
  | "BookingsSearch";

export interface IntentResult {
  intents: CopilotIntent[];
  category: "READ" | "WRITE" | "WORKFLOW";
  confidence: number;
  entities: {
    resident?: string;
    room?: string;
    status?: string;
    amount?: number;
    day?: string;
    email?: string;
    phone?: string;
    college?: string;
    joiningDate?: string;
    tab?: string;

    // --- New (additive) entity fields produced by the redesigned detector ---

    // Generic date captured from the message (today/tomorrow/ISO/DD-MM-YYYY/next <weekday>).
    date?: string;

    // Emergency / guardian / parent contact (name or phone) found near those keywords.
    emergencyContact?: string;
  };
}

export interface CopilotAction {
  type: CopilotIntent;
  payload: any;
}

export interface CopilotResponse {
  success: boolean;
  type:
    | "text"
    | "analytics"
    | "table"
    | "summary"
    | "confirmation"
    | "success"
    | "error"
    | "navigation"
    | "success_action";
  response: string;
  actions: CopilotAction[];
  metadata: {
    intents?: CopilotIntent[];
    entities?: any;
    [key: string]: any;
  };
}
