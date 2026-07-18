import { CopilotIntent, IntentResult } from "../types";

// ============================================================
// PG COPILOT — ENTITY EXTRACTION LAYER
// ------------------------------------------------------------
// Generic, extensible intent + entity detector.
//
// Design goals (see redesign brief):
//   • NO hardcoded resident-name lists.
//   • NO database access — pure NLP heuristics + regex only.
//   • Multiple entities extracted per sentence.
//   • Conversation memory works off *extracted* entities from
//     history, not off a fixed name list.
//   • Confidence is computed from real signals, never constant.
//
// The detector's ONLY responsibility is to understand the user's
// free-text message and return structured information. It stays
// fully decoupled from Supabase / planner / workflow logic.
// ============================================================


// ============================================================
// SECTION 0 — LEXICAL CONSTANTS
// ============================================================

const WEEKDAYS = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
] as const;

const PAYMENT_STATUSES = [
  "paid", "pending", "overdue", "unpaid", "partial", "settled",
] as const;

/**
 * Words that must NEVER be treated as resident names.
 * This is a *linguistic / domain* stopword list — it contains verbs,
 * articles, temporal nouns and PG-domain nouns. It is NOT a list of
 * residents, so adding a new resident never requires a code change.
 */
const NAME_STOPWORDS = new Set<string>([
  // articles / pronouns / prepositions / conjunctions
  "the", "a", "an", "my", "his", "her", "their", "our", "this", "that", "these", "those",
  "is", "am", "are", "was", "were", "be", "been", "being",
  "of", "to", "for", "from", "about", "with", "into", "in", "on", "at", "by", "as",
  "and", "or", "but", "who", "what", "which", "how", "when", "where", "why",
  "me", "please", "all", "any", "some", "new", "old", "next",
  // temporal
  ...WEEKDAYS, "today", "todays", "tomorrow", "tomorrows", "yesterday", "yesterdays", 
  "tonight", "morning", "evening", "week", "weekly", "month", "monthly", "year", "yearly", "daily",
  // PG-domain nouns & search keywords
  "room", "rooms", "payment", "payments", "rent", "fee", "fees", "dues",
  "menu", "food", "meals", "meal", "breakfast", "lunch", "dinner",
  "resident", "residents", "student", "students", "tenant", "tenants",
  "dashboard", "overview", "summary", "revenue", "occupancy", "gallery",
  "profile", "details", "info", "information", "status", "amount",
  "phone", "email", "contact", "emergency", "guardian", "parent",
  "college", "university", "institute", "uni", "date", "day", "booking", "bookings", "inquiry", "inquiries",
  // status adjectives / modifiers
  "list", "current", "latest", "upcoming", "recent", "active", "inactive",
  "vacant", "occupied", "empty", "full", "available", "booked",
  // action verbs (frequent sentence starters)
  "show", "find", "open", "view", "get", "see", "tell", "mark", "set", "update",
  "transfer", "move", "shift", "assign", "reassign", "add", "remove", "delete",
  "evict", "onboard", "create", "change", "edit", "check", "lookup", "search",
  "locate", "display", "navigate",
]);

/**
 * Original-case patterns. A resident name almost always appears right
 * after one of these trigger phrases. The capturing group grabs 1–2
 * Capitalized tokens (supports "Priya" and "Mohammed Ali").
 *
 * These run against the *original* message so capitalization is a signal.
 */
const NAME_PATTERNS: RegExp[] = [
  // "show Priya", "find Mohammed", "open Arjun", "show me Priya"
  /\b(?:show|find|open|view|locate|display|see|check|lookup|search)\s+(?:me\s+)?(?:info(?:rmation)?\s+(?:about|of|on)\s+|about\s+|details(?:\s+(?:about|of))?\s*)?([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)/,
  // "tell me about Kavya"
  /\btell\s+me\s+about\s+([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)/,
  // "who is Arjun", "where is Arjun staying"
  /\b(?:who|where)\s+(?:is|are)\s+([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)/,
  // "transfer Rahul to Room 204", "move Rahul to 204"
  /\b(?:transfer|move|shift|reassign|assign)\s+([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)\s+(?:to|into|in)\b/,
  // "mark Karthik as paid"
  /\b(?:mark|set|update)\s+([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)\s+as\b/,
  // "payment of Akash", "rent for Priya", "pending payment of Akash"
  /\b(?:payment|rent|fee|dues?)\s+(?:of|for|from|by)\s+([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)/,
  // "resident Priya", "student Arjun"
  /\b(?:resident|student|tenant)\s+([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)/,
  // "Priya's payment", "Rahul's room"
  /\b([A-Z][a-zA-Z]{1,}(?:\s+[A-Z][a-zA-Z]{1,})?)'s\b/,
];

/**
 * Fallback trigger tokens used when the user types in all-lowercase
 * (so capitalization cannot act as a signal). The token *after* one of
 * these verbs is a candidate name if it survives stopword filtering.
 */
const NAME_TRIGGER_VERBS = new Set<string>([
  "show", "find", "open", "view", "locate", "display", "see", "check", "lookup",
  "search", "tell", "mark", "set", "update", "transfer", "move", "shift",
  "assign", "reassign", "add", "remove", "delete", "evict", "onboard",
  "create", "change", "edit", "is", "about", "of", "for", "from", "by",
]);

/** Entity map alias — kept structurally identical to IntentResult.entities. */
type EntityMap = IntentResult["entities"];


// ============================================================
// SECTION 1 — SMALL UTILITIES
// ============================================================

function titleCase(token: string): string {
  return token
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w))
    .join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * A token is a plausible resident name if:
 *   • it is at least 2 chars,
 *   • none of its whitespace-separated parts are stopwords,
 *   • it is not purely numeric.
 */
function isValidName(token: string): boolean {
  const lower = token.toLowerCase().trim();
  if (lower.length < 2) return false;
  if (/^\d+$/.test(lower)) return false;
  const parts = lower.split(/\s+/);
  return parts.every((p) => !NAME_STOPWORDS.has(p));
}


// ============================================================
// SECTION 2 — INDIVIDUAL ENTITY EXTRACTORS (pure functions)
// ------------------------------------------------------------
// Each extractor is independent, side-effect free, and returns
// undefined when it finds nothing. They can be unit-tested in
// isolation and extended without touching the others.
// ============================================================

/** Room numbers — 3-digit tokens in a sane building range (100–999). */
function extractRoom(message: string): string | undefined {
  const m = message.match(/\b([1-9]\d{2})\b/);
  return m ? m[1] : undefined;
}

/** Indian-format mobile numbers (optional +91 / 0 prefix). */
function extractPhone(message: string): string | undefined {
  const m = message.match(/\b(?:\+?91[\s-]?)?(?:0)?([6-9]\d{9})\b/);
  return m ? (m[0].replace(/[\s-]/g, "")) : undefined;
}

/** Standard email addresses. */
function extractEmail(message: string): string | undefined {
  const m = message.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
  return m ? m[0] : undefined;
}

/** Money amounts — supports ₹, Rs, INR, "rupees", and trailing units. */
function extractMoney(msg: string): number | undefined {
  const prefixed = msg.match(/(?:rs\.?|₹|inr|rupees?)\s*(\d{1,3}(?:,\d{2,3})*)\b/);
  if (prefixed) return Number(prefixed[1].replace(/,/g, ""));
  const suffixed = msg.match(/\b(\d{3,6}(?:,\d{2,3})*)\s*(?:rs|rupees?|inr)\b/);
  if (suffixed) return Number(suffixed[1].replace(/,/g, ""));
  return undefined;
}

/** Weekday name, normalized to lowercase. */
function extractWeekday(msg: string): string | undefined {
  const day = WEEKDAYS.find((d) => new RegExp(`\\b${d}\\b`).test(msg));
  return day || undefined;
}

/**
 * Dates — supports ISO (2026-07-17), DD/MM/YYYY, relative words
 * (today / tomorrow / yesterday / next week) and "next <weekday>".
 * Returned as a normalized, human-readable string.
 */
function extractDate(msg: string): string | undefined {
  const iso = msg.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (iso) return iso[1];

  const dmy = msg.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/);
  if (dmy) {
    const dd = dmy[1].padStart(2, "0");
    const mm = dmy[2].padStart(2, "0");
    return `${dd}/${mm}/${dmy[3]}`;
  }

  if (/\btoday\b/.test(msg)) return "today";
  if (/\btomorrow\b/.test(msg)) return "tomorrow";
  if (/\byesterday\b/.test(msg)) return "yesterday";
  if (/\bnext\s+week\b/.test(msg)) return "next week";

  const nextDay = msg.match(/\bnext\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/);
  if (nextDay) return `next ${nextDay[1]}`;

  return undefined;
}

/** Payment status — normalized to Title Case. */
function extractStatus(msg: string): string | undefined {
  const s = PAYMENT_STATUSES.find((st) => new RegExp(`\\b${st}\\b`).test(msg));
  return s ? titleCase(s) : undefined;
}

/** College / university name. */
function extractCollege(message: string, msg: string): string | undefined {
  const m =
    message.match(/(?:stud(?:y|ies|ied)|study(?:ing)?)\s+at\s+([A-Z][A-Za-z\s&.]+?)(?:[,.]|\s+and\b|$)/) ||
    message.match(/(?:college|university|institute)\s*(?::|is|name(?:\s+is)?|named)?\s*[:\-]?\s*([A-Z][A-Za-z\s&.]+?)(?:[,.]|\s+and\b|$)/);
  if (m && m[1]) {
    const c = m[1].trim();
    if (c.length >= 2 && !["is", "the", "my", "name"].includes(c.toLowerCase())) {
      return c;
    }
  }
  return undefined;
}

/**
 * Emergency contact — captures a name and/or phone that follows an
 * emergency / guardian / parent keyword.
 */
function extractEmergencyContact(message: string, msg: string): string | undefined {
  // "emergency contact: Ravi", "guardian is Priya", "parent's name Raj"
  const nameM = message.match(
    /(?:emergency|guardian|parent)(?:'s)?\s+(?:contact|number|name|person)?\s*(?::|is|named|name\s+is)?\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/
  );
  if (nameM && nameM[1] && isValidName(nameM[1])) return nameM[1].trim();

  // fallback: phone number near the keyword
  const phoneM = message.match(/(?:emergency|guardian|parent)\D{0,20}(\+?\d[\d\s-]{8,}\d)/);
  if (phoneM) return phoneM[1].replace(/[\s-]/g, "");

  return undefined;
}

/**
 * Resident name — the centerpiece of the redesign.
 *
 * Three cascading strategies, each returning a confidence weight so the
 * confidence calculator can factor in *how* the name was found:
 *
 *   1. (HIGH, 0.9)  Trigger-phrase anchored, original-case match.
 *   2. (MED,  0.65) Standalone Capitalized token mid-sentence.
 *   3. (LOW,  0.5)  Lowercase token immediately after a trigger verb
 *                   (used when the user types in all-lowercase).
 *
 * No strategy consults a resident list — validity is decided purely by
 * the linguistic stopword filter (isValidName).
 */
function extractResidentName(
  message: string,
  msg: string
): { value: string; weight: number } | undefined {
  // --- Strategy 1: trigger-phrase anchored, original case ---
  for (const pattern of NAME_PATTERNS) {
    const m = message.match(pattern);
    if (m && m[1] && isValidName(m[1])) {
      return { value: titleCase(m[1]), weight: 0.9 };
    }
  }

  // --- Strategy 2: standalone capitalized token mid-sentence ---
  const tokens = message.match(/\b[A-Z][a-zA-Z]{1,}\b/g) || [];
  const wordList = message.split(/\s+/);
  for (const tok of tokens) {
    const bare = tok.replace(/[^A-Za-z]/g, "");
    const idx = wordList.findIndex((w) => w.replace(/[^A-Za-z]/g, "") === bare);
    // idx <= 0 → sentence starter (could be a verb); skip.
    if (idx > 0 && isValidName(tok)) {
      return { value: titleCase(tok), weight: 0.65 };
    }
  }

  // --- Strategy 3: lowercase fallback — token after a trigger verb ---
  const lowerTokens = msg.split(/[\s,;.!?]+/).filter(Boolean);
  for (let i = 0; i < lowerTokens.length - 1; i++) {
    if (NAME_TRIGGER_VERBS.has(lowerTokens[i])) {
      const next = lowerTokens[i + 1];
      if (next && isValidName(next) && !NAME_TRIGGER_VERBS.has(next)) {
        return { value: titleCase(next), weight: 0.5 };
      }
    }
  }

  return undefined;
}

/** Result of a single-message extraction pass (name kept with its weight). */
interface ExtractedEntities extends EntityMap {
  /** Internal confidence weight for the resident-name match (0–1). */
  _residentWeight?: number;
}

/**
 * Runs every extractor against one message and returns the combined
 * entity map. Multiple entities are populated independently, so a
 * single sentence such as "Move Rahul to Room 204 tomorrow" yields
 * resident + room + date in one pass.
 */
function extractEntities(message: string): ExtractedEntities {
  const msg = message.toLowerCase();
  const entities: ExtractedEntities = {};

  const room = extractRoom(message);
  if (room) entities.room = room;

  const phone = extractPhone(message);
  if (phone) entities.phone = phone;

  const email = extractEmail(message);
  if (email) entities.email = email;

  const money = extractMoney(msg);
  if (money !== undefined) entities.amount = money;

  const weekday = extractWeekday(msg);
  if (weekday) entities.day = weekday;

  const date = extractDate(msg);
  if (date) entities.date = date;

  const status = extractStatus(msg);
  if (status) entities.status = status;

  const college = extractCollege(message, msg);
  if (college) entities.college = college;

  const emergency = extractEmergencyContact(message, msg);
  if (emergency) entities.emergencyContact = emergency;

  const resident = extractResidentName(message, msg);
  if (resident) {
    entities.resident = resident.value;
    entities._residentWeight = resident.weight;
  }

  return entities;
}


// ============================================================
// SECTION 3 — CONVERSATION MEMORY (pronoun / ellipsis resolution)
// ------------------------------------------------------------
// Generic replacement for the old hardcoded "namesList" lookup.
// When the current message contains a pronoun (or is missing an
// entity the previous turn clearly had), we walk the history
// backwards and RE-RUN the extractors on each past message,
// inheriting any entity the current turn lacks.
//
// Because it reuses the same generic extractor, this works for ANY
// resident — no name ever needs to be hardcoded.
// ============================================================

const PRONOUN_REGEX = /\b(he|she|him|his|her|they|them|their|it|its|that|this)\b/i;

/** Entities that are meaningful to inherit across turns. */
const INHERITABLE_KEYS: (keyof ExtractedEntities)[] = [
  "resident", "room", "status", "amount", "day", "date",
  "phone", "email", "college", "emergencyContact",
];

function resolveFromHistory(
  message: string,
  current: ExtractedEntities,
  history?: { role: string; content: string }[]
): ExtractedEntities {
  if (!history || history.length === 0) return current;

  const msg = message.toLowerCase();
  const hasPronoun = PRONOUN_REGEX.test(msg);
  const isFollowUp = 
    hasPronoun ||
    msg.startsWith("what about") ||
    msg.startsWith("how about") ||
    msg.startsWith("and ") ||
    msg.startsWith("did ") ||
    msg.startsWith("has ") ||
    msg.startsWith("who ") ||
    msg.startsWith("whose ") ||
    msg.split(/\s+/).length <= 3; // very short query, e.g. "paid?", "room?", "details?"

  if (!isFollowUp) return current;

  const merged: ExtractedEntities = { ...current };

  // Scan backwards from the most recent turn.
  for (let i = history.length - 1; i >= 0; i--) {
    const past = extractEntities(history[i].content);
    for (const key of INHERITABLE_KEYS) {
      if (merged[key] === undefined && past[key] !== undefined) {
        (merged[key] as any) = past[key];
      }
    }
    if (INHERITABLE_KEYS.every((k) => merged[k] !== undefined)) break;
  }

  // Preserve the original name-match weight if memory filled it in.
  if (!merged._residentWeight && merged.resident) {
    merged._residentWeight = 0.45; // inherited → slightly lower confidence
  }

  return merged;
}


// ============================================================
// SECTION 4 — INTENT CLASSIFICATION
// ------------------------------------------------------------
// Multi-intent: a single message can produce several intents.
// Returns the intents AND a count of explicit trigger matches, which
// feeds the confidence calculator.
// ============================================================

interface ClassificationResult {
  intents: CopilotIntent[];
  /** Number of intents that fired on an explicit keyword/phrase. */
  explicitHits: number;
}

function classifyIntents(
  msg: string,
  entities: ExtractedEntities
): ClassificationResult {
  const intents: CopilotIntent[] = [];
  let explicitHits = 0;

  if (msg.includes("summary") || msg.includes("dashboard") || msg.includes("overview")) {
    intents.push("DashboardSummary"); explicitHits++;
  }
  if (msg.includes("revenue") || msg.includes("financial") || msg.includes("rent collected") || msg.includes("total collected")) {
    intents.push("RevenueReport"); explicitHits++;
  }
  if (msg.includes("occupancy")) {
    intents.push("OccupancySummary"); explicitHits++;
  }
  if (
    msg.includes("vacant") || 
    msg.includes("available rooms") || 
    msg.includes("which rooms are empty") || 
    msg.includes("empty room") ||
    msg.includes("not occupied") ||
    msg.includes("unoccupied") ||
    msg.includes("non occupied")
  ) {
    intents.push("AvailableRooms"); explicitHits++;
  }
  if (
    (msg.includes("occupied") && !msg.includes("not occupied") && !msg.includes("non occupied")) || 
    msg.includes("full room") || 
    msg.includes("rooms are full")
  ) {
    intents.push("OccupiedRooms"); explicitHits++;
  }
  if (msg.includes("pending payment") || msg.includes("overdue") || msg.includes("who hasn't paid") || msg.includes("unpaid")) {
    intents.push("PendingPayments"); explicitHits++;
  }
  if (
    msg.includes("search resident") ||
    msg.includes("find resident") ||
    msg.includes("lookup resident") ||
    msg.includes("show resident") ||
    msg.includes("list resident") ||
    msg.includes("all resident") ||
    msg.includes("all student") ||
    msg.includes("all tenant") ||
    msg.includes("list student") ||
    msg.includes("list tenant") ||
    msg.includes("show student") ||
    msg.includes("show tenant") ||
    msg.includes("show all") ||
    msg.includes("who is") ||
    msg.includes("whose number") ||
    msg.includes("whose phone") ||
    msg.includes("whose email") ||
    msg.includes("who has") ||
    msg.includes("contact number") ||
    msg.includes("checking out") ||
    msg.includes("check out") ||
    msg.includes("checkout") ||
    msg.includes("vacating") ||
    msg.includes("vacate") ||
    msg.includes("leaving") ||
    entities.phone ||
    entities.email ||
    (entities.resident &&
      !msg.includes("add") && !msg.includes("remove") && !msg.includes("delete") &&
      !msg.includes("update") && !msg.includes("transfer") &&
      !msg.includes("paid") && !msg.includes("pay"))
  ) {
    intents.push("ResidentSearch");
    if (
      msg.includes("search resident") || msg.includes("find resident") ||
      msg.includes("lookup resident") || msg.includes("show resident") ||
      msg.includes("list resident") || msg.includes("all resident") ||
      msg.includes("all student") || msg.includes("all tenant") ||
      msg.includes("list student") || msg.includes("show student") ||
      msg.includes("show all") || msg.includes("who is") ||
      msg.includes("whose number") || msg.includes("whose phone") ||
      msg.includes("whose email") || msg.includes("who has") ||
      msg.includes("contact number") ||
      msg.includes("checking out") ||
      msg.includes("check out") ||
      msg.includes("checkout") ||
      msg.includes("vacating") ||
      msg.includes("vacate") ||
      msg.includes("leaving") ||
      entities.phone ||
      entities.email
    ) {
      explicitHits++;
    }
  }

  // Handle listing all residents
  if (
    msg === "residents" ||
    msg === "students" ||
    msg === "tenants" ||
    (msg.includes("list") && msg.includes("resident")) ||
    (msg.includes("show") && msg.includes("all") && msg.includes("resident")) ||
    (msg.includes("display") && msg.includes("all") && msg.includes("resident")) ||
    (msg.includes("get") && msg.includes("all") && msg.includes("resident")) ||
    (msg.includes("see") && msg.includes("all") && msg.includes("resident")) ||
    (msg.includes("display") && msg.includes("resident") && !msg.includes("room") && !msg.includes("payment")) ||
    (msg.includes("all residents")) ||
    (msg.includes("list residents")) ||
    (msg.includes("show residents")) ||
    (msg.includes("get residents"))
  ) {
    intents.push("ListAllResidents");
    if (
      msg === "residents" ||
      msg === "students" ||
      msg === "tenants" ||
      msg.includes("list all resident") ||
      msg.includes("show all resident") ||
      (msg.includes("display all resident")) ||
      (msg.includes("get all resident")) ||
      (msg.includes("see all resident")) ||
      (msg.includes("all residents")) ||
      (msg.includes("list residents")) ||
      (msg.includes("show residents")) ||
      (msg.includes("get residents"))
    ) {
      explicitHits++;
    }
  }
  if (
    msg.includes("search room") ||
    msg.includes("find room") ||
    msg.includes("lookup room") ||
    msg.includes("show room") ||
    (entities.room &&
      !msg.includes("transfer") && !msg.includes("change") &&
      !msg.includes("add") && !msg.includes("remove") && !msg.includes("onboard"))
  ) {
    intents.push("RoomSearch");
    if (msg.includes("search room") || msg.includes("find room") || msg.includes("lookup room") || msg.includes("show room")) {
      explicitHits++;
    }
  }
  if (
    (msg.includes("food") || msg.includes("menu") || msg.includes("meals") ||
      msg.includes("breakfast") || msg.includes("lunch") || msg.includes("dinner")) &&
    !msg.includes("update") && !msg.includes("change") && !msg.includes("set")
  ) {
    intents.push("MenuSearch"); explicitHits++;
  }
  if (msg.includes("booking") || msg.includes("inquiry") || msg.includes("inquiries")) {
    intents.push("BookingsSearch"); explicitHits++;
  }
  if (
    msg.includes("checking in") ||
    msg.includes("check in") ||
    msg.includes("checkin") ||
    msg.includes("joining") ||
    msg.includes("move in") ||
    msg.includes("move-in")
  ) {
    intents.push("ResidentSearch");
    intents.push("BookingsSearch");
    explicitHits++;
  }
  if (msg.includes("add resident") || msg.includes("new resident") || msg.includes("onboard") || msg.includes("create student")) {
    intents.push("AddResident"); explicitHits++;
  }
  if (msg.includes("remove resident") || msg.includes("delete resident") || msg.includes("evict") || msg.includes("checkout resident")) {
    intents.push("RemoveResident"); explicitHits++;
  }
  if (msg.includes("update resident") || msg.includes("edit profile") || msg.includes("change email") || msg.includes("change phone")) {
    intents.push("UpdateResident"); explicitHits++;
  }
  if (msg.includes("transfer") || msg.includes("change room") || msg.includes("reassign")) {
    intents.push("TransferRoom"); explicitHits++;
  }
  if (
    msg.includes("paid his rent") || msg.includes("mark paid") ||
    msg.includes("update payment") || msg.includes("paid rent") ||
    /\bmark\s+[a-z]+(?:\s+[a-z]+)?\s+(?:as\s+)?paid\b/.test(msg) ||
    (msg.includes("payment") && entities.resident &&
      (msg.includes("update") || msg.includes("mark") || msg.includes("change") || msg.includes("set")))
  ) {
    intents.push("UpdatePayment"); explicitHits++;
  }
  // READ payment status queries — "has X paid?", "did X pay?", "X's payment status"
  if (
    !intents.includes("UpdatePayment") && (
      (entities.resident && (msg.includes("paid") || msg.includes("pay") || msg.includes("payment"))) ||
      msg.includes("payment status") ||
      msg.includes("has paid") ||
      msg.includes("did pay") ||
      msg.includes("cleared rent") ||
      msg.includes("cleared payment")
    )
  ) {
    intents.push("PendingPayments"); explicitHits++;
  }
  if (msg.includes("update food") || msg.includes("update menu") || msg.includes("change food") || msg.includes("change menu")) {
    intents.push("UpdateMenu"); explicitHits++;
  }

  // Navigation is special — it also decides the target tab.
  if (msg.includes("go to") || msg.includes("navigate") || msg.includes("show dashboard") || msg.includes("open gallery")) {
    intents.push("GeneralNavigation"); explicitHits++;
    if (msg.includes("gallery")) entities.tab = "gallery";
    else if (msg.includes("food") || msg.includes("menu")) entities.tab = "food";
    else if (msg.includes("payment")) entities.tab = "payments";
    else if (msg.includes("room")) entities.tab = "room_directory";
    else if (msg.includes("resident") || msg.includes("student")) entities.tab = "students";
    else entities.tab = "dashboard";
  }

  if (intents.length === 0) intents.push("UnknownIntent");

  return { intents, explicitHits };
}


// ============================================================
// SECTION 5 — TASK CATEGORY
// ============================================================

const WRITE_INTENTS: CopilotIntent[] = [
  "AddResident", "RemoveResident", "UpdateResident",
  "TransferRoom", "UpdatePayment", "UpdateMenu",
];

function deriveCategory(intents: CopilotIntent[]): "READ" | "WRITE" | "WORKFLOW" {
  const hasWrite = intents.some((i) => WRITE_INTENTS.includes(i));
  if (!hasWrite) return "READ";
  if (intents.includes("TransferRoom") || intents.includes("AddResident") || intents.includes("RemoveResident")) {
    return "WORKFLOW";
  }
  return "WRITE";
}


// ============================================================
// SECTION 6 — CONFIDENCE CALCULATION
// ------------------------------------------------------------
// Replaces the old constant 0.95. Confidence is a function of:
//   • whether we recognized the intent at all,
//   • how many explicit trigger phrases fired,
//   • how many supporting entities we extracted,
//   • whether a resident was identified (and how reliably),
//   • how many competing intents were detected (ambiguity penalty).
// ============================================================

function calculateConfidence(args: {
  intents: CopilotIntent[];
  entities: ExtractedEntities;
  explicitHits: number;
}): number {
  const { intents, entities, explicitHits } = args;

  if (intents.includes("UnknownIntent")) {
    return 0.25;
  }

  const entityHits = INHERITABLE_KEYS.reduce(
    (n, k) => n + (entities[k] !== undefined ? 1 : 0),
    0
  );

  // More than one intent on a READ path often means ambiguity.
  const ambiguities = Math.max(0, intents.length - 1);

  let score = 0.45; // baseline for any recognized intent
  score += Math.min(explicitHits * 0.12, 0.3);   // explicit trigger phrases
  score += Math.min(entityHits * 0.05, 0.2);     // supporting entities
  score -= Math.min(ambiguities * 0.08, 0.16);   // competing intents

  if (entities.resident) {
    // Weight by HOW the name was found (anchored > inferred > inherited).
    score += 0.04 + (entities._residentWeight ?? 0.5) * 0.04;
  }

  return clamp(score, 0, 0.99);
}


// ============================================================
// SECTION 7 — PUBLIC ENTRY POINT
// ------------------------------------------------------------
// Signature and return shape are intentionally identical to the
// previous implementation, so routeIntent() and the rest of the
// planner continue to work unchanged (backward compatible).
// ============================================================

export function detectIntent(
  message: string,
  history?: { role: string; content: string }[]
): IntentResult {
  // 1. Extract every entity from the current message.
  const extracted = extractEntities(message);

  // 2. Resolve pronouns / ellipses against history (generic, no name list).
  const entities = resolveFromHistory(message, extracted, history);

  // 3. Classify intents (multi-intent capable).
  const msg = message.toLowerCase();
  const { intents, explicitHits } = classifyIntents(msg, entities);

  // 4. Derive task category.
  const category = deriveCategory(intents);

  // 5. Compute a meaningful confidence.
  const confidence = calculateConfidence({ intents, entities, explicitHits });

  // Strip the internal weight helper before returning — it is not part
  // of the public IntentResult.entities contract.
  const { _residentWeight, ...publicEntities } = entities;

  return {
    intents,
    category,
    confidence,
    entities: publicEntities,
  };
}
