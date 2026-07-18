import { CopilotIntent } from "../types";

/**
 * Context Builder compiles minimum required information to provide the LLM context.
 */
export function buildCopilotContext(intent: CopilotIntent, data: any): string {
  if (data === null) {
    return "Administrative Context:\nNo data is currently available in the database records.";
  }

  let context = "Administrative Context:\n";

  switch (intent) {
    case "DashboardSummary":
      context += `- Total Registered Students: ${data.totalStudents || 0}\n` +
                 `- Active Bed Occupancy: ${data.occupiedBeds || 0} occupied out of ${data.totalBeds || 0} total beds\n` +
                 `- Total Outstanding Pending Dues: ₹${data.totalPendingPayments || 0}`;
      break;

    case "RevenueReport":
      context += `- Rent Collected: ₹${data.rentCollected || 0}\n` +
                 `- Pending Dues: ₹${data.pendingDues || 0}\n` +
                 `- Overdue Dues: ₹${data.overdueDues || 0}\n` +
                 `- Total Expected Rent: ₹${data.totalExpected || 0}`;
      break;

    case "OccupancySummary":
      context += `- Total Beds Capacity: ${data.totalBeds || 0}\n` +
                 `- Occupied Beds: ${data.occupiedBeds || 0}\n` +
                 `- Vacant Beds: ${data.vacantBeds || 0}\n` +
                 `- Bed Occupancy Rate: ${data.occupancyRate || "0%"}`;
      break;

    case "AvailableRooms": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No rooms are currently available.";
      } else {
        list.forEach((r: any) => {
          context += `- Room ${r.room_number}: floor ${r.floor}, type ${r.room_type}, ac ${r.ac_type}, vacancies: ${r.vacancies}/${r.max_occupancy} (rent ₹${r.monthly_rent_per_head || r.monthly_rent}/mo)\n`;
          const occupants = Array.isArray(r.occupants) ? r.occupants : [];
          if (occupants.length > 0) {
            context += `  Occupants (${occupants.length}):\n`;
            occupants.forEach((o: any) => {
              context += `    • ${o.name} (phone: ${o.phone || "N/A"})\n`;
            });
          } else {
            context += `  No occupants (fully vacant)\n`;
          }
        });
      }
      break;
    }

    case "OccupiedRooms": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No rooms are fully occupied.";
      } else {
        list.forEach((r: any) => {
          context += `- Room ${r.room_number}: floor ${r.floor}, type ${r.room_type}, ac ${r.ac_type} (fully occupied)\n`;
          const occupants = Array.isArray(r.occupants) ? r.occupants : [];
          if (occupants.length > 0) {
            context += `  Occupants (${occupants.length}):\n`;
            occupants.forEach((o: any) => {
              context += `    • ${o.name} (phone: ${o.phone || "N/A"})\n`;
            });
          }
        });
      }
      break;
    }

    case "PendingPayments": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No pending, overdue, or partial payment records found in the system.";
      } else {
        list.forEach((p: any) => {
          context += `- ${p.studentName}: Room ${p.roomNumber}, total amount ₹${p.amount}, paid ₹${p.amountPaid || 0}, balance ₹${p.balance || 0}, due on ${p.dueDate} [Status: ${p.status}]\n`;
        });
      }
      break;
    }

    case "ResidentSearch": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No residents currently enrolled in the system.";
      } else {
        context += `Total residents: ${list.length}\n`;
        list.forEach((s: any) => {
          context += `- Resident ${s.name}: Room ${s.roomNumber}, college ${s.college || "N/A"}, phone ${s.phone || "N/A"}, joining date ${s.joiningDate || "N/A"}, vacating date ${s.vacatingDate || "N/A"}\n`;
        });
      }
      break;
    }

    case "ListAllResidents": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No resident records found in the database.";
      } else {
        context += `Total Residents: ${list.length}\n`;
        list.forEach((s: any, idx: number) => {
          context += `${idx + 1}. ${s.name}: Room ${s.roomNumber}, college ${s.college || "N/A"}, phone ${s.phone || "N/A"}, status: ${s.status || "active"}, joining date ${s.joiningDate || "N/A"}, vacating date ${s.vacatingDate || "N/A"}\n`;
        });
      }
      break;
    }

    case "RoomSearch": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No matching room records found.";
      } else {
        list.forEach((r: any) => {
          context += `- Room ${r.room_number}: floor ${r.floor}, type ${r.room_type}, ac ${r.ac_type}, rent ₹${r.monthly_rent_per_head || r.monthly_rent}/mo, vacant beds: ${r.vacancies}/${r.max_occupancy}\n`;
          const occupants = Array.isArray(r.occupants) ? r.occupants : [];
          if (occupants.length > 0) {
            context += `  Current occupants (${occupants.length}):\n`;
            occupants.forEach((o: any) => {
              context += `    • ${o.name} (phone: ${o.phone || "N/A"}, since: ${o.since || "N/A"})\n`;
            });
          } else {
            context += `  No current occupants on record.\n`;
          }
        });
      }
      break;
    }

    case "MenuSearch": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No menu records found.";
      } else {
        list.forEach((m: any) => {
          context += `- Day ${m.day.toUpperCase()}: Breakfast: ${m.breakfast || "N/A"}, Lunch: ${m.lunch || "N/A"}, Dinner: ${m.dinner || "N/A"}${m.special ? `, Special: ${m.special}` : ""}\n`;
        });
      }
      break;
    }

    case "BookingsSearch": {
      const list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        context += "No booking inquiries or reservation requests found in the system.";
      } else {
        context += `Total Booking Inquiries: ${list.length}\n`;
        list.forEach((b: any, idx: number) => {
          context += `${idx + 1}. Inquiry by ${b.full_name}: phone ${b.mobile_number || "N/A"}, email ${b.email || "N/A"}, sharing preferred: ${b.sharing_type}, move-in: ${b.preferred_move_in_date}, stay: ${b.expected_stay_duration} months, message: "${b.message || "N/A"}" (received at ${b.created_at})\n`;
        });
      }
      break;
    }

    default:
      context += "No relevant query data matches current context.";
  }

  return context.trim();
}
