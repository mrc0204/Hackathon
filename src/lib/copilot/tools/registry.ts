import { createClient } from "@supabase/supabase-js";

export interface ToolResult<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  executionTime: number;
}

// Helper to calculate execution time and standardize errors
async function runTool<T>(fn: () => Promise<T>): Promise<ToolResult<T>> {
  const start = Date.now();
  try {
    const data = await fn();
    return {
      success: true,
      data,
      error: null,
      executionTime: Date.now() - start
    };
  } catch (err: any) {
    console.error("[COPILOT DB] Tool run error:", err?.message || err);
    return {
      success: false,
      data: null,
      error: err?.message || "Unknown error",
      executionTime: Date.now() - start
    };
  }
}

/**
 * Unwraps a Supabase response, throwing if it errored.
 * THIS IS THE KEY FIX: previously query errors were being silently
 * swallowed (`res.data || []`), so a failed query looked identical
 * to "no rows found" from the bot's point of view. That's why queries
 * about real residents/rooms/payments could come back as
 * "no relevant information available" even when data existed -
 * the underlying query was failing and nobody could tell.
 */
function unwrap<T>(res: { data: T | null; error: any }, fallback: T): T {
  if (res.error) {
    throw new Error(res.error.message || "Database query failed");
  }
  return (res.data ?? fallback) as T;
}

// Parses a "YYYY-MM-DD" (or any date-only) string WITHOUT timezone drift.
// `new Date("2024-01-15")` parses as UTC midnight, and then reading
// .getMonth()/.getFullYear() on it uses the server's *local* timezone,
// which can silently roll the date back/forward a day near midnight.
// This always reads the calendar date exactly as written.
function parseDateOnly(dateStr: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateStr.split("-").map((n) => parseInt(n, 10));
  if (!y || !m || !d) {
    throw new Error(`Invalid date string: "${dateStr}". Expected format YYYY-MM-DD.`);
  }
  return { year: y, month: m, day: d };
}

function addDaysToDateOnly(dateStr: string, days: number): string {
  const { year, month, day } = parseDateOnly(dateStr);
  // Use UTC noon as the anchor so day-math never crosses a local
  // timezone boundary into the wrong calendar day.
  const anchor = Date.UTC(year, month - 1, day, 12, 0, 0);
  const shifted = new Date(anchor + days * 24 * 60 * 60 * 1000);
  return shifted.toISOString().split("T")[0];
}

// Shared vacancy calculation used by getAvailableRooms / getOccupiedRooms / searchRoom
function withVacancies(rooms: any[], occupancy: any[]): any[] {
  const occByRoomId = new Map(occupancy.map((o: any) => [o.room_id, o]));
  return rooms.map((r: any) => {
    const occRow = occByRoomId.get(r.id);
    return {
      ...r,
      vacancies: occRow ? Number((occRow as any).vacancies) : Number(r.max_occupancy)
    };
  });
}

function withOccupants(rooms: any[], occupants: any[]): any[] {
  const occupantsByRoomNum = new Map();
  occupants.forEach((o: any) => {
    if (o.room_number) {
      const rn = String(o.room_number);
      if (!occupantsByRoomNum.has(rn)) {
        occupantsByRoomNum.set(rn, []);
      }
      occupantsByRoomNum.get(rn).push({
        name: o.name,
        phone: o.phone_no,
        since: o.room_start_date
      });
    }
  });

  return rooms.map((r: any) => ({
    ...r,
    occupants: occupantsByRoomNum.get(String(r.room_number)) || []
  }));
}

// Robustly splits the packed guardian_name field ("[College] X | Guardian: Y").
// The previous implementation used includes()/split("|") with no anchoring,
// so a college name that itself contained "|" or any deviation from the
// exact expected format silently produced wrong or blank fields.
function parseGuardianField(guardianName: string | null | undefined): {
  college: string;
  emergencyContact: string;
} {
  if (!guardianName) {
    return { college: "N/A", emergencyContact: "N/A" };
  }
  const match = guardianName.match(/^\[College\]\s*([\s\S]*?)\s*\|\s*Guardian:\s*([\s\S]*)$/);
  if (match) {
    return {
      college: match[1].trim() || "N/A",
      emergencyContact: match[2].trim() || "N/A"
    };
  }
  // Doesn't match the packed format at all -> treat whole thing as the contact,
  // same fallback behavior as before, but now reached deliberately, not by accident.
  return { college: "N/A", emergencyContact: guardianName.trim() || "N/A" };
}

export async function getDashboardSummary(client: any): Promise<ToolResult<any>> {
  return runTool(async () => {
    const [studentsCount, roomsRes, occRes, paymentsRes] = await Promise.all([
      client.from("students").select("id", { count: "exact", head: true }),
      client.from("rooms").select("*"),
      client.from("room_occupancy").select("*"),
      client.from("payments").select("status, amount_due, balance_amount").in("status", ["pending", "overdue", "partial"])
    ]);

    if (studentsCount.error) throw new Error(studentsCount.error.message);
    const rawRooms = unwrap(roomsRes, []);
    const occupancy = unwrap(occRes, []);
    const pendingPayments = paymentsRes.error ? [] : (paymentsRes.data || []);

    const totalStudents = studentsCount.count || 0;

    const totalBeds = rawRooms.reduce((acc: number, r: any) => acc + (r.is_active ? r.max_occupancy : 0), 0);
    const occByRoomId = new Map(occupancy.map((o: any) => [o.room_id, o]));
    const occupiedBeds = rawRooms.reduce((acc: number, r: any) => {
      const occRow = occByRoomId.get(r.id);
      return acc + (r.is_active ? (occRow ? Number((occRow as any).current_occupancy) : 0) : 0);
    }, 0);
    const totalPendingPayments = pendingPayments.reduce((acc: number, p: any) => acc + Number(p.balance_amount !== undefined ? p.balance_amount : (p.amount_due || 0)), 0);

    return {
      totalStudents,
      totalBeds,
      occupiedBeds,
      totalPendingPayments
    };
  });
}

export async function getRevenueSummary(client: any): Promise<ToolResult<any>> {
  return runTool(async () => {
    const res = await client.from("payments").select("*");
    const rawPayments = unwrap(res, []);

    // Rent collected = Sum of all amount_paid across all statuses
    const rentCollected = rawPayments
      .reduce((acc: number, p: any) => acc + Number(p.amount_paid || 0), 0);

    // Pending dues = Remaining balance for active/partial/pending statuses
    const pendingDues = rawPayments
      .filter((p: any) => p.status === "pending" || p.status === "partial")
      .reduce((acc: number, p: any) => acc + Number(p.balance_amount !== undefined ? p.balance_amount : (p.amount_due || 0)), 0);

    // Overdue dues = Remaining balance for overdue status
    const overdueDues = rawPayments
      .filter((p: any) => p.status === "overdue")
      .reduce((acc: number, p: any) => acc + Number(p.balance_amount !== undefined ? p.balance_amount : (p.amount_due || 0)), 0);

    const totalExpected = rentCollected + pendingDues + overdueDues;

    return {
      rentCollected,
      pendingDues,
      overdueDues,
      totalExpected
    };
  });
}

export async function getOccupancySummary(client: any): Promise<ToolResult<any>> {
  return runTool(async () => {
    const [roomsRes, occRes] = await Promise.all([
      client.from("rooms").select("*"),
      client.from("room_occupancy").select("*")
    ]);

    const rawRooms = unwrap(roomsRes, []);
    const occupancy = unwrap(occRes, []);
    const occByRoomId = new Map(occupancy.map((o: any) => [o.room_id, o]));

    const totalBeds = rawRooms.reduce((acc: number, r: any) => acc + (r.is_active ? r.max_occupancy : 0), 0);
    const occupiedBeds = rawRooms.reduce((acc: number, r: any) => {
      const occRow = occByRoomId.get(r.id);
      return acc + (r.is_active ? (occRow ? Number((occRow as any).current_occupancy) : 0) : 0);
    }, 0);
    const vacantBeds = Math.max(totalBeds - occupiedBeds, 0);
    const occupancyRate = totalBeds > 0 ? `${Math.round((occupiedBeds / totalBeds) * 100)}%` : "0%";

    return {
      totalBeds,
      occupiedBeds,
      vacantBeds,
      occupancyRate
    };
  });
}

export async function getAvailableRooms(client: any): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const [roomsRes, occRes, occupantsRes] = await Promise.all([
      client.from("rooms").select("*"),
      client.from("room_occupancy").select("*"),
      client.from("current_students_with_room").select("student_id, name, phone_no, room_number, room_start_date")
    ]);

    const rooms = unwrap(roomsRes, []);
    const occupancy = unwrap(occRes, []);
    const occupants = occupantsRes.data || [];

    const roomsWithVacancies = withVacancies(rooms, occupancy).filter((r: any) => r.is_active && r.vacancies > 0);
    return withOccupants(roomsWithVacancies, occupants);
  });
}

export async function getOccupiedRooms(client: any): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const [roomsRes, occRes, occupantsRes] = await Promise.all([
      client.from("rooms").select("*"),
      client.from("room_occupancy").select("*"),
      client.from("current_students_with_room").select("student_id, name, phone_no, room_number, room_start_date")
    ]);

    const rooms = unwrap(roomsRes, []);
    const occupancy = unwrap(occRes, []);
    const occupants = occupantsRes.data || [];

    const roomsWithVacancies = withVacancies(rooms, occupancy).filter((r: any) => r.is_active && r.vacancies === 0);
    return withOccupants(roomsWithVacancies, occupants);
  });
}

export async function getPendingPayments(client: any): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const [paymentsRes, studentsRes, roomsRes] = await Promise.all([
      client.from("payments").select("*").in("status", ["pending", "overdue", "partial"]),
      client.from("students").select("id, name"),
      client.from("current_students_with_room").select("student_id, room_number")
    ]);

    const payments = unwrap(paymentsRes, []);
    const students = unwrap(studentsRes, []);
    const roomInfo = unwrap(roomsRes, []);

    const studentById = new Map(students.map((s: any) => [s.id, s]));
    const roomByStudentId = new Map(roomInfo.map((r: any) => [r.student_id, r]));

    return payments
      .map((p: any) => {
        const student: any = studentById.get(p.student_id);
        const room: any = roomByStudentId.get(p.student_id);
        return {
          id: p.id,
          studentName: student ? student.name : "Unknown",
          roomNumber: room ? room.room_number : "Unassigned",
          amount: p.amount_due,
          amountPaid: p.amount_paid || 0,
          balance: p.balance_amount || p.amount_due,
          dueDate: p.due_date,
          status: p.status
        };
      })
      .sort((a: any, b: any) => (a.dueDate || "").localeCompare(b.dueDate || ""));
  });
}

export async function searchResident(client: any, queryStr: string): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const cleanQuery = (queryStr || "").replace(/[<>"'`]/g, "").trim();

    let queryBuilder = client.from("students").select("*");

    if (cleanQuery) {
      const isPhone = /^\+?[0-9\s-]{7,15}$/.test(cleanQuery);
      const isEmail = cleanQuery.includes("@");

      if (isPhone) {
        // Strip non-digit characters except leading plus if any
        const digits = cleanQuery.replace(/[^0-9+]/g, "");
        queryBuilder = queryBuilder.ilike("phone_no", `%${digits}%`);
      } else if (isEmail) {
        queryBuilder = queryBuilder.ilike("email", `%${cleanQuery}%`);
      } else {
        queryBuilder = queryBuilder.ilike("name", `%${cleanQuery}%`);
      }
    } else {
      queryBuilder = queryBuilder.eq("status", "active").order("name");
    }

    const studentsRes = await queryBuilder;
    const rawStudents = unwrap(studentsRes, []);
    if (rawStudents.length === 0) return [];

    const roomsRes = await client.from("current_students_with_room").select("*");
    const rawRooms = unwrap(roomsRes, []);
    const roomByStudentId = new Map(rawRooms.map((r: any) => [r.student_id, r]));

    return rawStudents.map((s: any) => {
      const room: any = roomByStudentId.get(s.id);
      const { college, emergencyContact } = parseGuardianField(s.guardian_name);
      return {
        id: s.id,
        name: s.name,
        phone: s.phone_no,
        email: s.email,
        college,
        roomNumber: room ? room.room_number : "Not Assigned",
        joiningDate: s.joining_date,
        vacatingDate: s.vacating_date,
        emergencyContact
      };
    });
  });
}

export async function searchRoom(client: any, roomNumber: string): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const cleanRoom = (roomNumber || "").replace(/[<>"'`]/g, "").trim();
    if (!cleanRoom) {
      throw new Error("Room number is empty. Please provide a room number to search for.");
    }

    const [roomsRes, occRes, occupantsRes] = await Promise.all([
      client.from("rooms").select("*").ilike("room_number", cleanRoom),
      client.from("room_occupancy").select("*"),
      client.from("current_students_with_room").select("student_id, name, phone_no, room_number, room_start_date")
        .ilike("room_number", cleanRoom)
    ]);

    const rooms = unwrap(roomsRes, []);
    const occupancy = unwrap(occRes, []);
    const occupants = occupantsRes.data || [];

    return withOccupants(withVacancies(rooms, occupancy), occupants);
  });
}

export async function listAllResidents(client: any): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const [studentsRes, roomsRes] = await Promise.all([
      client.from("students").select("id, name, phone_no, email, guardian_name, status, joining_date, vacating_date"),
      client.from("current_students_with_room").select("*")
    ]);

    const students = unwrap(studentsRes, []);
    const roomInfo = unwrap(roomsRes, []);
    const roomByStudentId = new Map(roomInfo.map((r: any) => [r.student_id, r]));

    return students.map((s: any) => {
      const room: any = roomByStudentId.get(s.id);
      const { college, emergencyContact } = parseGuardianField(s.guardian_name);

      return {
        id: s.id,
        name: s.name,
        phone: s.phone_no,
        email: s.email,
        college,
        roomNumber: room ? room.room_number : "Not Assigned",
        joiningDate: s.joining_date,
        vacatingDate: s.vacating_date,
        emergencyContact,
        status: s.status
      };
    });
  });
}

export async function addResident(client: any, payload: {
  name: string;
  phone: string;
  email: string;
  college: string;
  roomNumber: string;
  joiningDate: string;
  emergencyContact: string;
  guardianPhone?: string;
}): Promise<ToolResult<boolean>> {
  return runTool(async () => {
    if (!payload.name || !payload.joiningDate) {
      throw new Error("Resident name and joining date are required.");
    }

    const cleanPhone = (payload.phone || "").replace(/[\s-()]/g, "");
    const { year, month } = parseDateOnly(payload.joiningDate); // validates format up front

    // 1. Insert Resident profile row
    const studentInsertRes = await client.from("students").insert({
      name: payload.name,
      phone_no: cleanPhone,
      email: payload.email,
      guardian_name: `[College] ${payload.college || ""} | Guardian: ${payload.emergencyContact || ""}`,
      // TODO: guardian_number previously had a hardcoded placeholder value here.
      // Now uses the real guardianPhone if supplied by the caller, falling back
      // to null. If the DB column is NOT NULL, either make it nullable or make
      // guardianPhone a required field upstream - a hardcoded fake number was
      // silently corrupting every resident's emergency contact info.
      guardian_number: payload.guardianPhone ? payload.guardianPhone.replace(/[\s-()]/g, "") : null,
      status: "active",
      joining_date: payload.joiningDate
    }).select("id").single();

    if (studentInsertRes.error) {
      throw new Error(studentInsertRes.error.message);
    }
    const student = studentInsertRes.data;

    let historySuccess = false;

    try {
      if (payload.roomNumber) {
        const roomRes = await client
          .from("rooms")
          .select("id, monthly_rent_per_head")
          .eq("room_number", payload.roomNumber)
          .maybeSingle();
        if (roomRes.error) throw new Error(roomRes.error.message);

        const room = roomRes.data;
        if (!room) {
          // Previously this failed silently: the student was created with no
          // room/payment and the tool still reported success:true. Now we
          // fail loudly so the caller (and the bot) knows onboarding was
          // incomplete rather than reporting a false success.
          throw new Error(
            `Resident "${payload.name}" was created, but room "${payload.roomNumber}" does not exist. ` +
            `No room assignment or initial invoice was created.`
          );
        }

        // 2. Insert Room assignment history (DB triggers handle occupancy increments)
        const srhRes = await client.from("student_room_history").insert({
          student_id: student.id,
          room_id: room.id,
          start_date: payload.joiningDate
        });
        if (srhRes.error) throw new Error(srhRes.error.message);
        historySuccess = true;

        // 3. Generate initial payment monthly rent invoice
        const dueDate = addDaysToDateOnly(payload.joiningDate, 5);
        const payRes = await client.from("payments").insert({
          student_id: student.id,
          billing_year: year,
          billing_month: month,
          payment_date: null,
          due_date: dueDate,
          amount_due: room.monthly_rent_per_head,
          amount_paid: 0,
          status: "pending",
          notes: "Initial check-in monthly rent invoice."
        });
        if (payRes.error) throw new Error(payRes.error.message);
      }
      return true;
    } catch (e: any) {
      // Transaction Safety Rollback
      console.warn("[COPILOT DB] Onboarding sub-step failed, rolling back database writes...", e.message);
      if (historySuccess) {
        await client.from("student_room_history").delete().eq("student_id", student.id);
      }
      await client.from("students").delete().eq("id", student.id);
      throw e;
    }
  });
}

export async function removeResident(client: any, payload: { residentId: string }): Promise<ToolResult<boolean>> {
  return runTool(async () => {
    if (!payload.residentId) throw new Error("residentId is required.");

    // 1. Delete student assignments
    const srhRes = await client.from("student_room_history").delete().eq("student_id", payload.residentId);
    if (srhRes.error) throw new Error(srhRes.error.message);

    // 2. Delete payments
    const payRes = await client.from("payments").delete().eq("student_id", payload.residentId);
    if (payRes.error) throw new Error(payRes.error.message);

    // 3. Delete student profile row
    const studRes = await client.from("students").delete().eq("id", payload.residentId);
    if (studRes.error) throw new Error(studRes.error.message);

    return true;
  });
}

export async function updateResident(client: any, payload: { residentId: string; updates: any }): Promise<ToolResult<boolean>> {
  return runTool(async () => {
    if (!payload.residentId) throw new Error("residentId is required.");
    if (!payload.updates || Object.keys(payload.updates).length === 0) {
      throw new Error("No updates provided.");
    }
    const res = await client.from("students").update(payload.updates).eq("id", payload.residentId);
    if (res.error) throw new Error(res.error.message);
    return true;
  });
}

export async function transferRoom(client: any, payload: { residentId: string; roomNumber: string }): Promise<ToolResult<boolean>> {
  return runTool(async () => {
    if (!payload.residentId || !payload.roomNumber) {
      throw new Error("residentId and roomNumber are required.");
    }

    const roomRes = await client.from("rooms").select("id").eq("room_number", payload.roomNumber).maybeSingle();
    if (roomRes.error) throw new Error(roomRes.error.message);
    if (!roomRes.data) throw new Error(`Room "${payload.roomNumber}" not found.`);
    const room = roomRes.data;

    // Close the current open room assignment row
    const closeRes = await client
      .from("student_room_history")
      .update({ end_date: new Date().toISOString().split("T")[0], end_reason: "transferred" })
      .eq("student_id", payload.residentId)
      .is("end_date", null)
      .select("id");
    if (closeRes.error) throw new Error(closeRes.error.message);
    if (!closeRes.data || closeRes.data.length === 0) {
      // Nothing was closed - resident may not currently have an active room.
      // Previously this failed silently and still went on to open a new
      // assignment, which could leave two "open" history rows for one resident.
      throw new Error(`Resident "${payload.residentId}" has no active room assignment to transfer from.`);
    }

    // Open the new room assignment row
    const openRes = await client.from("student_room_history").insert({
      student_id: payload.residentId,
      room_id: room.id,
      start_date: new Date().toISOString().split("T")[0]
    });

    if (openRes.error) throw new Error(openRes.error.message);
    return true;
  });
}

export async function updatePayment(client: any, payload: { paymentId: string; status: string; amountPaid?: number }): Promise<ToolResult<boolean>> {
  return runTool(async () => {
    if (!payload.paymentId) throw new Error("paymentId is required.");

    const validStatuses = ["pending", "paid", "overdue", "waived"];
    const status = (payload.status || "").toLowerCase();
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status "${payload.status}". Must be one of: ${validStatuses.join(", ")}.`);
    }

    const updates: any = { status };
    if (status === "paid") {
      updates.payment_date = new Date().toISOString().split("T")[0];
      if (payload.amountPaid !== undefined) {
        updates.amount_paid = payload.amountPaid;
      }
    }
    const res = await client.from("payments").update(updates).eq("id", payload.paymentId);
    if (res.error) throw new Error(res.error.message);
    return true;
  });
}

export async function getMenu(client: any): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const res = await client.from("food_menu").select("*");
    return unwrap(res, []);
  });
}

export async function updateMenu(client: any, payload: { day: string; updates: any }): Promise<ToolResult<boolean>> {
  return runTool(async () => {
    const validDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
    const day = (payload.day || "").toLowerCase();
    if (!validDays.includes(day)) {
      throw new Error(`Invalid day "${payload.day}". Must be a full weekday name.`);
    }
    if (!payload.updates || Object.keys(payload.updates).length === 0) {
      throw new Error("No updates provided.");
    }
    const res = await client.from("food_menu").update(payload.updates).eq("day", day);
    if (res.error) throw new Error(res.error.message);
    return true;
  });
}

export function navigateDashboard(tabName: string): ToolResult<{ tab: string }> {
  const start = Date.now();
  return {
    success: true,
    data: { tab: tabName },
    error: null,
    executionTime: Date.now() - start
  };
}

export async function getBookings(client: any): Promise<ToolResult<any[]>> {
  return runTool(async () => {
    const res = await client.from("bookings").select("*").order("created_at", { ascending: false });
    return unwrap(res, []);
  });
}
