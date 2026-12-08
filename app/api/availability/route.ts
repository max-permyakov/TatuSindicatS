import { apiResponse, upcomingSlots } from "../../../lib/availability";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return apiResponse({ slots: await upcomingSlots() });
  } catch (error) {
    console.error("Availability could not be read", error);
    return apiResponse({ error: "Расписание временно недоступно." }, 503);
  }
}
