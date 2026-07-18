import { UserIntent, AdminIntent, RetrievalResult } from "./types";
import { retrieveMenu, retrieveRooms, retrieveStudents, retrievePayments } from "./dbRetrieval";

export async function routeUserIntent(
  client: any,
  intent: UserIntent,
  message: string
): Promise<RetrievalResult> {
  let data: any = null;

  switch (intent) {
    case "menu":
      data = await retrieveMenu(client, message);
      break;
    case "rooms":
    case "pricing":
      data = await retrieveRooms(client);
      break;
    case "facilities":
    case "rules":
    case "visitor_policy":
    case "contact":
    case "navigation":
      // Static facts, handled by ContextBuilder
      data = {};
      break;
    default:
      data = null;
  }

  return { intent, data };
}

export async function routeAdminIntent(
  client: any,
  intent: AdminIntent,
  message: string
): Promise<RetrievalResult> {
  let data: any = null;

  switch (intent) {
    case "residents":
      data = await retrieveStudents(client);
      break;
    case "rooms":
    case "occupancy":
      data = await retrieveRooms(client);
      break;
    case "revenue":
    case "payments":
      data = await retrievePayments(client);
      break;
    case "analytics":
      // Query students and payments in parallel
      const [students, payments] = await Promise.all([
        retrieveStudents(client),
        retrievePayments(client)
      ]);
      data = { students, payments };
      break;
    case "dashboard_summary":
      // Query rooms, payments, and students in parallel
      const [rList, pList, sList] = await Promise.all([
        retrieveRooms(client),
        retrievePayments(client),
        retrieveStudents(client)
      ]);
      data = { rooms: rList, payments: pList, students: sList };
      break;
    default:
      data = null;
  }

  return { intent, data };
}
