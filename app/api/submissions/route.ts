import { and, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { slots, submissions } from "../../../db/schema";
import { apiResponse } from "../../../lib/availability";
import { studioMinute } from "../../../lib/studio-time";
import { readRequest, validateSubmission } from "../../../lib/submission-validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const input = await readRequest(request);
  const payload = validateSubmission(input);
  if (!payload) return apiResponse({ error: "Проверьте данные и подтвердите согласие на отправку." }, 400);
  if (input?.website) return apiResponse({ received: true }, 201);

  try {
    const db = getDb();
    const [existing] = await db.select({ id: submissions.id }).from(submissions).where(eq(submissions.id, payload.id)).limit(1);
    if (existing) return apiResponse({ received: true });

    const { date, time, service } = payload.details;
    if (typeof date === "string" && typeof time === "string" && typeof service === "string") {
      const [available] = await db.select({ id: slots.id }).from(slots)
        .where(and(eq(slots.service, service), eq(slots.date, date), eq(slots.time, time))).limit(1);
      if (!available || date + "T" + time <= studioMinute()) {
        return apiResponse({ error: "Это время больше недоступно. Обновите страницу или предложите другую дату." }, 409);
      }
    }

    await db.insert(submissions).values({
      ...payload, status: payload.kind === "review" ? "pending" : "new", createdAt: new Date().toISOString(),
    }).onConflictDoNothing();
    return apiResponse({ received: true }, 201);
  } catch {
    console.error("Submission could not be saved");
    return apiResponse({ error: "Отправка временно недоступна. Повторите попытку или позвоните в студию." }, 503);
  }
}
