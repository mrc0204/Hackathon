import { CopilotAction, CopilotResponse } from "../types";
import * as tools from "../tools/registry";
import { buildConfirmation } from "./confirmationEngine";
import { buildErrorResponse, buildSuccessResponse } from "./responseEngine";

/**
 * Validates mutation requirements, collects missing inputs, and designs safety execution plans.
 */
export async function planWorkflow(
  client: any,
  intent: string,
  entities: any
): Promise<CopilotResponse> {
  // Onboarding Resident workflow
  if (intent === "AddResident") {
    const name = entities.resident || "";
    const roomNum = entities.room || "";

    if (!name) {
      return buildErrorResponse("Please specify the resident name (e.g. 'Add resident Rohan to room 103').");
    }
    if (!roomNum) {
      return buildErrorResponse("Please specify the room number (e.g. 'Add resident Rohan to room 103').");
    }

    // Required fields check: prevent inventing missing details!
    const missing: string[] = [];
    if (!entities.phone) missing.push("Phone Number");
    if (!entities.email) missing.push("Email Address");
    if (!entities.college) missing.push("College Name");
    if (!entities.emergencyContact) missing.push("Emergency Contact (Guardian Name)");

    if (missing.length > 0) {
      return buildErrorResponse(
        `To onboard **${name}**, I still need the following information:\n` +
        missing.map(m => `- **${m}**`).join("\n") +
        `\n\nPlease provide these details in your next message (e.g., "phone is 9876543210, email is rahul@gmail.com, college is DTU, emergency contact is Vivek").`
      );
    }

    const resRooms = await tools.searchRoom(client, roomNum);
    const targetRooms = resRooms.data || [];
    if (targetRooms.length === 0) {
      return buildErrorResponse(`Room ${roomNum} does not exist.`);
    }

    const roomObj = targetRooms[0];
    if (roomObj.vacancies <= 0) {
      return buildErrorResponse(`Cannot onboard: Room **${roomNum}** is already full.`);
    }

    const payload = {
      name,
      phone: entities.phone,
      email: entities.email,
      college: entities.college,
      roomNumber: roomNum,
      joiningDate: new Date().toISOString().split("T")[0],
      emergencyContact: entities.emergencyContact
    };

    const planMessage = `I will onboard resident **${name}** and assign them to **Room ${roomNum}** (rent: ₹${roomObj.monthly_rent_per_head}/month per head).\n\nPlease click Confirm to execute.`;
    const action: CopilotAction = {
      type: "AddResident",
      payload
    };

    return buildConfirmation(planMessage, [action], { intent, entities });
  }

  // Room Transfer workflow
  if (intent === "TransferRoom") {
    const searchName = entities.resident || "";
    const targetRoomNum = entities.room || "";

    if (!searchName || !targetRoomNum) {
      return buildErrorResponse("Please specify both the resident name and target room number (e.g. 'Transfer Rohan to room 202').");
    }

    const resSearch = await tools.searchResident(client, searchName);
    const searchRes = resSearch.data || [];
    
    if (searchRes.length > 1) {
      let listNames = searchRes.map(s => `- **${s.name}** (Room ${s.roomNumber})`).join("\n");
      return buildErrorResponse(`I found ${searchRes.length} residents matching "${searchName}":\n${listNames}\n\nWhich one would you like to transfer?`);
    }
    if (searchRes.length === 0) {
      return buildErrorResponse(`Resident "${searchName}" was not found.`);
    }

    const resident = searchRes[0];
    const resRooms = await tools.searchRoom(client, targetRoomNum);
    const targetRoomList = resRooms.data || [];
    if (targetRoomList.length === 0) {
      return buildErrorResponse(`Target room "${targetRoomNum}" does not exist.`);
    }

    const roomObj = targetRoomList[0];
    if (roomObj.vacancies <= 0) {
      return buildErrorResponse(`Transfer aborted: Destination Room **${targetRoomNum}** is already full.`);
    }

    const planMessage = `I will transfer resident **${resident.name}** from room **${resident.roomNumber}** to room **${targetRoomNum}**.\n\nPlease click Confirm to proceed.`;
    const action: CopilotAction = {
      type: "TransferRoom",
      payload: { residentId: resident.id, roomNumber: targetRoomNum }
    };

    return buildConfirmation(planMessage, [action], { intent, entities });
  }

  // Update Payment status workflow
  if (intent === "UpdatePayment") {
    const searchName = entities.resident || "";
    if (!searchName) {
      return buildErrorResponse("Please specify the resident name to update payment.");
    }

    const resSearch = await tools.searchResident(client, searchName);
    const searchRes = resSearch.data || [];

    if (searchRes.length > 1) {
      let listNames = searchRes.map(s => `- **${s.name}** (Room ${s.roomNumber})`).join("\n");
      return buildErrorResponse(`I found ${searchRes.length} residents matching "${searchName}":\n${listNames}\n\nWhich one would you like to update?`);
    }
    if (searchRes.length === 0) {
      return buildErrorResponse(`No resident matching "${searchName}" was found.`);
    }

    const resident = searchRes[0];
    const resPending = await tools.getPendingPayments(client);
    const pendingPaymentsList = resPending.data || [];
    const matchedPayment = pendingPaymentsList.find(
      (p: any) => p.studentName.toLowerCase().includes(resident.name.toLowerCase())
    );

    if (!matchedPayment) {
      return buildSuccessResponse("text", `Resident **${resident.name}** does not have any pending payments.`);
    }

    const planMessage = `I found resident **${resident.name}** with a pending payment of **₹${matchedPayment.amount}** (due on ${matchedPayment.dueDate}).\n\nI will mark this payment as **Paid**. Please confirm.`;
    const action: CopilotAction = {
      type: "UpdatePayment",
      payload: { paymentId: matchedPayment.id, status: "Paid", residentName: resident.name }
    };

    return buildConfirmation(planMessage, [action], { intent, entities });
  }

  // Remove Resident workflow
  if (intent === "RemoveResident") {
    const searchName = entities.resident || "";
    if (!searchName) {
      return buildErrorResponse("Please provide the name of the resident to remove.");
    }

    const resSearch = await tools.searchResident(client, searchName);
    const searchRes = resSearch.data || [];

    if (searchRes.length > 1) {
      let listNames = searchRes.map(s => `- **${s.name}** (Room ${s.roomNumber})`).join("\n");
      return buildErrorResponse(`I found ${searchRes.length} residents matching "${searchName}":\n${listNames}\n\nWhich one would you like to remove?`);
    }
    if (searchRes.length === 0) {
      return buildErrorResponse(`Resident "${searchName}" was not found.`);
    }

    const resident = searchRes[0];
    const planMessage = `I found resident **${resident.name}** (in room ${resident.roomNumber}).\n\nI will remove their profile and delete pending dues. This cannot be undone. Please confirm.`;
    const action: CopilotAction = {
      type: "RemoveResident",
      payload: { residentId: resident.id, name: resident.name }
    };

    return buildConfirmation(planMessage, [action], { intent, entities });
  }

  // Update mess Menu workflow
  if (intent === "UpdateMenu") {
    const day = entities.day || "";
    if (!day) {
      return buildErrorResponse("Please specify which day to update the food menu for.");
    }

    const planMessage = `I will update the mess menu for **${day.toUpperCase()}** to standard holiday meals (Breakfast: Idli Sambar, Lunch: Chole Bhature, Dinner: Paneer Masala). Please confirm.`;
    const action: CopilotAction = {
      type: "UpdateMenu",
      payload: {
        day,
        updates: {
          breakfast: "Idli Sambar & Tea",
          lunch: "Chole Bhature & Lassi",
          dinner: "Special Paneer Masala & Naan"
        }
      }
    };

    return buildConfirmation(planMessage, [action], { intent, entities });
  }

  return buildErrorResponse("Unsupported workflow category.");
}

/**
 * Executes a write operation with database transactions.
 */
export async function executeWorkflowTransaction(
  client: any,
  action: CopilotAction
): Promise<CopilotResponse> {
  const start = Date.now();
  let success = false;
  let replyMessage = "";

  try {
    switch (action.type) {
      case "UpdatePayment": {
        const res = await tools.updatePayment(client, action.payload);
        success = res.success;
        replyMessage = success 
          ? `Success! The payment status for **${action.payload.residentName}** has been marked as **${action.payload.status}**.`
          : `Failed to update payment: ${res.error || "database error"}`;
        break;
      }

      case "TransferRoom": {
        const res = await tools.transferRoom(client, action.payload);
        success = res.success;
        replyMessage = success
          ? "Success! The resident has been successfully transferred to the target room."
          : `Failed to execute room transfer: ${res.error || "database error"}`;
        break;
      }

      case "AddResident": {
        const res = await tools.addResident(client, action.payload);
        success = res.success;
        replyMessage = success
          ? `Success! Onboarded resident **${action.payload.name}** and assigned them to room **${action.payload.roomNumber}**.`
          : `Failed to onboard resident: ${res.error || "database error"}`;
        break;
      }

      case "RemoveResident": {
        const res = await tools.removeResident(client, action.payload);
        success = res.success;
        replyMessage = success
          ? `Success! Resident **${action.payload.name}** has been removed from the records.`
          : `Failed to delete resident record: ${res.error || "database error"}`;
        break;
      }

      case "UpdateMenu": {
        const res = await tools.updateMenu(client, action.payload);
        success = res.success;
        replyMessage = success
          ? `Success! The mess menu for **${action.payload.day.toUpperCase()}** has been updated.`
          : `Failed to update menu: ${res.error || "database error"}`;
        break;
      }

      case "ListAllResidents": {
        const res = await tools.listAllResidents(client);
        success = res.success;
        if (success && res.data) {
          const residents = res.data as any[];
          if (residents.length === 0) {
            replyMessage = "No residents found in the database.";
          } else {
            const residentList = residents
              .map((r: any) => `- **${r.name}** (Room ${r.roomNumber}, ${r.college})`)
              .join("\n");
            replyMessage = `Found **${residents.length}** residents:\n\n${residentList}`;
          }
        } else {
          replyMessage = `Failed to fetch residents: ${res.error || "database error"}`;
        }
        break;
      }

      default:
        replyMessage = "Unsupported write action execution.";
    }

    const responseType = success ? "success_action" : "error";
    return buildSuccessResponse(responseType, replyMessage, { executedAction: action.type, latency: Date.now() - start });
  } catch (err: any) {
    return buildErrorResponse(`Action execution error: ${err.message}`);
  }
}
