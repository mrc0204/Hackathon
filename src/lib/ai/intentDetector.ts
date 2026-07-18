import { UserIntent, AdminIntent } from "./types";

export function detectUserIntent(message: string): UserIntent {
  const msg = message.toLowerCase();

  // 1. Menu
  if (msg.includes("menu") || msg.includes("food") || msg.includes("breakfast") || msg.includes("lunch") || msg.includes("dinner") || msg.includes("meal") || msg.includes("mess") || msg.includes("eat")) {
    return "menu";
  }

  // 2. Room Pricing
  if (msg.includes("price") || msg.includes("rent") || msg.includes("cost") || msg.includes("rate") || msg.includes("charges") || msg.includes("rent amount")) {
    return "pricing";
  }

  // 3. Available Rooms
  if (msg.includes("room") || msg.includes("vacancy") || msg.includes("avail") || msg.includes("vacant") || msg.includes("sharing") || msg.includes("dormitory") || msg.includes("bed")) {
    return "rooms";
  }

  // 4. Facilities
  if (msg.includes("facility") || msg.includes("facilities") || msg.includes("amenities") || msg.includes("gym") || msg.includes("laundry") || msg.includes("wifi") || msg.includes("internet") || msg.includes("water") || msg.includes("ro ")) {
    return "facilities";
  }

  // 5. Visitor Policy
  if (msg.includes("visitor") || msg.includes("parent") || msg.includes("guest") || msg.includes("relative") || msg.includes("allow visitor")) {
    return "visitor_policy";
  }

  // 6. Hostel Rules
  if (msg.includes("rule") || msg.includes("curfew") || msg.includes("timing") || msg.includes("time") || msg.includes("lock") || msg.includes("gate")) {
    return "rules";
  }

  // 7. Contact Information
  if (msg.includes("contact") || msg.includes("phone") || msg.includes("email") || msg.includes("owner") || msg.includes("warden") || msg.includes("rajesh") || msg.includes("address") || msg.includes("location") || msg.includes("reach") || msg.includes("whatsapp")) {
    return "contact";
  }

  // 8. Dashboard Navigation
  if (msg.includes("navigate") || msg.includes("navigation") || msg.includes("go to") || msg.includes("dashboard link") || msg.includes("tab") || msg.includes("click")) {
    return "navigation";
  }

  return "unsupported";
}

export function detectAdminIntent(message: string): AdminIntent {
  const msg = message.toLowerCase();

  // 1. Residents
  if (msg.includes("resident") || msg.includes("student") || msg.includes("tenant") || msg.includes("people") || msg.includes("who is staying")) {
    return "residents";
  }

  // 2. Revenue
  if (msg.includes("revenue") || msg.includes("collection") || msg.includes("collected") || msg.includes("profit") || msg.includes("earnings") || msg.includes("financials")) {
    return "revenue";
  }

  // 3. Occupancy
  if (msg.includes("occupancy") || msg.includes("capacity") || msg.includes("full") || msg.includes("fill rate")) {
    return "occupancy";
  }

  // 4. Payments
  if (msg.includes("payment") || msg.includes("invoice") || msg.includes("receipt") || msg.includes("fee") || msg.includes("transaction") || msg.includes("outstanding") || msg.includes("overdue") || msg.includes("late fee")) {
    return "payments";
  }

  // 5. Analytics
  if (msg.includes("analytics") || msg.includes("stats") || msg.includes("statistics") || msg.includes("report") || msg.includes("defaulter")) {
    return "analytics";
  }

  // 6. Dashboard Summary
  if (msg.includes("summary") || msg.includes("overview") || msg.includes("metrics") || msg.includes("kpi") || msg.includes("dashboard")) {
    return "dashboard_summary";
  }

  // 7. Rooms
  if (msg.includes("room")) {
    return "rooms";
  }

  return "unsupported";
}
