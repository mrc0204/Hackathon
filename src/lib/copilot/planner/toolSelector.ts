import * as tools from "../tools/registry";
import { CopilotIntent } from "../types";

export async function executeReadTools(client: any, intents: CopilotIntent[], entities: any) {
  const queryPromises = intents.map(async (intent) => {
    let result: any = null;
    switch (intent) {
      case "DashboardSummary":
        result = await tools.getDashboardSummary(client);
        break;
      case "RevenueReport":
        result = await tools.getRevenueSummary(client);
        break;
      case "OccupancySummary":
        result = await tools.getOccupancySummary(client);
        break;
      case "AvailableRooms":
        result = await tools.getAvailableRooms(client);
        break;
      case "OccupiedRooms":
        result = await tools.getOccupiedRooms(client);
        break;
      case "PendingPayments":
        result = await tools.getPendingPayments(client);
        break;
      case "ResidentSearch":
        result = await tools.searchResident(client, entities.resident || entities.phone || entities.email || "");
        break;
      case "RoomSearch":
        result = await tools.searchRoom(client, entities.room || "");
        break;
      case "MenuSearch":
        result = await tools.getMenu(client);
        break;
      case "GeneralNavigation":
        result = tools.navigateDashboard(entities.tab || "dashboard");
        break;
      case "ListAllResidents":
        result = await tools.listAllResidents(client);
        break;
      case "BookingsSearch":
        result = await tools.getBookings(client);
        break;
    }
    return { intent, ...result };
  });

  return Promise.all(queryPromises);
}
