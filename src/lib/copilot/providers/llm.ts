import { CopilotIntent } from "../types";

interface LLMRequest {
  systemPrompt: string;
  userPrompt: string;
  intent: CopilotIntent;
  contextData: any;
}

export async function* queryLLMStream({ systemPrompt, userPrompt, intent, contextData }: LLMRequest): AsyncGenerator<string, void, unknown> {
  const groqKey = process.env.GROQ_API_KEY;

  if (groqKey && groqKey.startsWith("gsk_")) {
    try {
      console.log("[COPILOT LLM] Initiating streaming request to Groq...");
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.1,
          stream: true
        })
      });

      if (response.ok && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const cleanLine = line.trim();
            if (!cleanLine || cleanLine === "data: [DONE]") continue;

            if (cleanLine.startsWith("data: ")) {
              try {
                const parsed = JSON.parse(cleanLine.substring(6));
                const content = parsed.choices?.[0]?.delta?.content || "";
                if (content) {
                  yield content;
                }
              } catch (e) {}
            }
          }
        }
        console.log("[COPILOT LLM] Groq stream completed successfully.");
        return;
      } else {
        console.warn(`[COPILOT LLM] Groq stream failed with status ${response.status}. Using fallback.`);
      }
    } catch (err: any) {
      console.warn(`[COPILOT LLM] Groq streaming failed: ${err.message}. Using fallback.`);
    }
  }

  console.log("[COPILOT LLM] Using local rule-based fallback stream.");
  const fallbackText = getLocalResponseFallback(intent, contextData, userPrompt);
  const chunkSize = 15;
  for (let i = 0; i < fallbackText.length; i += chunkSize) {
    yield fallbackText.substring(i, i + chunkSize);
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
}

export async function queryLLM({ systemPrompt, userPrompt, intent, contextData }: LLMRequest): Promise<string> {
  const groqKey = process.env.GROQ_API_KEY;

  if (groqKey && groqKey.startsWith("gsk_")) {
    try {
      console.log("[COPILOT LLM] Initiating non-streaming request to Groq...");
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.1
        })
      });

      if (response.ok) {
        const json = await response.json();
        const output = json.choices?.[0]?.message?.content;
        console.log("[COPILOT LLM] Groq non-streaming request succeeded.");
        if (output) return output.trim();
      } else {
        console.warn(`[COPILOT LLM] Groq API returned status ${response.status}. Using local provider fallback.`);
      }
    } catch (err: any) {
      console.error("[COPILOT LLM] Groq query error:", err.message);
    }
  }

  console.log("[COPILOT LLM] Using local rule-based static fallback.");
  return getLocalResponseFallback(intent, contextData, userPrompt);
}

function getLocalResponseFallback(intent: CopilotIntent, contextData: any, userPrompt: string): string {
  if (contextData === null || contextData === undefined) {
    // This usually means the database query failed (auth/RLS issue) or no GROQ_API_KEY is set.
    return `⚠️ Could not retrieve data for your request. This is usually caused by one of:\n` +
      `1. Missing **GROQ_API_KEY** in the server environment (add it to .env.local)\n` +
      `2. The admin session token was not found — please log out and log back in.\n\n` +
      `Please contact your system administrator.`;
  }

  switch (intent) {
    case "DashboardSummary":
      return `Here is your PGOS Dashboard Summary:\n` +
             `- Total Students: ${contextData.totalStudents || 0}\n` +
             `- Total Occupied Beds: ${contextData.occupiedBeds || 0} / ${contextData.totalBeds || 0}\n` +
             `- Total Pending Payments: ₹${contextData.totalPendingPayments || 0}`;

    case "RevenueReport":
      return `PGOS Financial Summary:\n` +
             `- Rent Collected: ₹${contextData.rentCollected || 0}\n` +
             `- Pending Dues: ₹${contextData.pendingDues || 0}\n` +
             `- Overdue Dues: ₹${contextData.overdueDues || 0}\n` +
             `- Total Expected: ₹${contextData.totalExpected || 0}`;

    case "OccupancySummary":
      return `PGOS Room Occupancy Breakdown:\n` +
             `- Total Beds: ${contextData.totalBeds || 0}\n` +
             `- Occupied: ${contextData.occupiedBeds || 0}\n` +
             `- Vacant: ${contextData.vacantBeds || 0}\n` +
             `- Occupancy Rate: ${contextData.occupancyRate || "0"}`;

    case "AvailableRooms": {
      if (!Array.isArray(contextData) || contextData.length === 0) {
        return "No rooms are currently available.";
      }
      let reply = "Here are the available rooms in PGOS:\n";
      contextData.forEach((r: any) => {
        reply += `- Room ${r.room_number}: floor ${r.floor}, type ${r.room_type}, ac ${r.ac_type}, vacancies: ${r.vacancies} beds available (rent ₹${r.monthly_rent_per_head || r.monthly_rent}/month)\n`;
      });
      return reply.trim();
    }

    case "OccupiedRooms": {
      if (!Array.isArray(contextData) || contextData.length === 0) {
        return "No rooms are fully occupied.";
      }
      let reply = "Here are the fully occupied rooms:\n";
      contextData.forEach((r: any) => {
        reply += `- Room ${r.room_number}: floor ${r.floor}, type ${r.room_type}, ac ${r.ac_type} (fully occupied, ${r.max_occupancy} beds)\n`;
      });
      return reply.trim();
    }

    case "PendingPayments": {
      if (!Array.isArray(contextData) || contextData.length === 0) {
        return "There are no pending, overdue, or partial payments.";
      }
      let reply = "Here are the pending/overdue/partial payments:\n";
      contextData.forEach((p: any) => {
        reply += `- ${p.studentName || p.tenantName} (Room ${p.roomNumber}): total ₹${p.amount}, paid ₹${p.amountPaid || 0}, balance ₹${p.balance || 0} due on ${p.dueDate} [Status: ${p.status}]\n`;
      });
      return reply.trim();
    }

    case "ResidentSearch": {
      if (!Array.isArray(contextData) || contextData.length === 0) {
        return "No matching resident records were found.";
      }
      let reply = "I found the following resident records:\n";
      contextData.forEach((s: any) => {
        reply += `- ${s.name}: Room ${s.roomNumber || "Not Assigned"}, college ${s.college || "N/A"}, contact ${s.phone || "N/A"}, joining date ${s.joiningDate || "N/A"}${s.vacatingDate ? `, checkout date ${s.vacatingDate}` : ""}\n`;
      });
      return reply.trim();
    }

    case "RoomSearch": {
      if (!Array.isArray(contextData) || contextData.length === 0) {
        return "No matching room records were found.";
      }
      let reply = "I found the following room records:\n";
      contextData.forEach((r: any) => {
        reply += `- Room ${r.room_number}: floor ${r.floor}, type ${r.room_type}, ac ${r.ac_type}, rent ₹${r.monthly_rent_per_head || r.monthly_rent}/mo (vacancies: ${r.vacancies}/${r.max_occupancy} beds)\n`;
      });
      return reply.trim();
    }

    case "MenuSearch": {
      if (!Array.isArray(contextData) || contextData.length === 0) {
        return "No food menu records were found.";
      }
      let reply = "Weekly Food Menu:\n";
      contextData.forEach((item: any) => {
        reply += `- ${item.day.toUpperCase()}: Breakfast: ${item.breakfast || "Not set"}, Lunch: ${item.lunch || "Not set"}, Dinner: ${item.dinner || "Not set"}${item.special ? `, Special: ${item.special}` : ""}\n`;
      });
      return reply.trim();
    }

    case "BookingsSearch": {
      if (!Array.isArray(contextData) || contextData.length === 0) {
        return "No booking inquiries or reservation requests were found.";
      }
      let reply = "Here are the current booking inquiries:\n";
      contextData.forEach((b: any) => {
        reply += `- Inquiry by ${b.full_name}: phone ${b.mobile_number}, preferred sharing: ${b.sharing_type}, stay duration: ${b.expected_stay_duration} months, move-in: ${b.preferred_move_in_date}\n`;
      });
      return reply.trim();
    }

    case "UnknownIntent":
    default:
      return "I can only assist you with operations inside the PGOS admin dashboard.";
  }
}
