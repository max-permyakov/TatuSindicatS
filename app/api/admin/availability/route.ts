import { adminError } from "../../../../lib/admin-auth";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { slots } from "../../../../db/schema";
import { apiResponse, upcomingSlots } from "../../../../lib/availability";
import { services } from "../../../../lib/studio";
import { addDays, bookingDays, studioMinute } from "../../../../lib/studio-time";

export const dynamic = "force-dynamic";

function validSlot(body: unknown): body is { service: string; date: string; time: string } {
  if (!body || typeof body !== "object") return false;
  const { service, date, time } = body as Record<string, unknown>;
  if (!services.some((item) => item.id === service) || typeof date !== "string" || typeof time !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^(?:09|1[0-9]):[0-5]\d$/.test(time)) return false;
  const parsed = new Date(date + "T00:00:00Z");
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) return false;
  const now = studioMinute();
  return date + "T" + time > now && date <= addDays(now.slice(0, 10), bookingDays);
}

export async function GET(request: Request) {
  const denied = await adminError(request);
  if (denied) return denied;
  return apiResponse({ slots: await upcomingSlots() });
}

export async function POST(request: Request) {
  const denied = await adminError(request);
  if (denied) return denied;
  const body: unknown = await request.json().catch(() => null);
  if (!validSlot(body)) return apiResponse({ error: "Выберите услугу, будущую дату в пределах 60 дней и время с 9:00 до 20:00." }, 400);

  const slot = { id: crypto.randomUUID(), service: body.service, date: body.date, time: body.time };
  const [created] = await getDb().insert(slots).values(slot).onConflictDoNothing().returning();
  if (!created) return apiResponse({ error: "Такое окно уже опубликовано." }, 409);
  return apiResponse({ slot: created }, 201);
}

export async function DELETE(request: Request) {
  const denied = await adminError(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) return apiResponse({ error: "Окно не найдено." }, 404);
  await getDb().delete(slots).where(eq(slots.id, id));
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
