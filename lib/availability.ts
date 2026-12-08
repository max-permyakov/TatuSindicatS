import { and, asc, gt, gte, lte, or, eq } from "drizzle-orm";
import { getDb } from "../db";
import { slots } from "../db/schema";
import { addDays, bookingDays, studioMinute } from "./studio-time";

export function upcomingSlots(now = new Date()) {
  const [today, minute] = studioMinute(now).split("T");
  return getDb().select().from(slots)
    .where(and(gte(slots.date, today), lte(slots.date, addDays(today, bookingDays)),
      or(gt(slots.date, today), and(eq(slots.date, today), gt(slots.time, minute)))))
    .orderBy(asc(slots.date), asc(slots.time), asc(slots.service));
}

export function apiResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
