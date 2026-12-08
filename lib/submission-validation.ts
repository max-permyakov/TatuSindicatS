import { services } from "./studio";
import { addDays, bookingDays, studioDate } from "./studio-time";
import { contactMethods, requestKinds, sketchOptions, tattooAreas, tattooColors, type RequestKind } from "./submissions";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export function validId(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

export async function readRequest(request: Request): Promise<Record<string, unknown> | undefined> {
  if (request.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") return;
  const reader = request.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.byteLength;
      if (bytes > 24_000) { await reader.cancel(); return; }
      text += decoder.decode(part.value, { stream: true });
    }
    text += decoder.decode();
    const data: unknown = JSON.parse(text);
    if (data && typeof data === "object" && !Array.isArray(data)) return data as Record<string, unknown>;
  } catch {
    return;
  } finally {
    reader.releaseLock();
  }
}

function allowed(value: unknown, options: readonly string[]): value is string {
  return typeof value === "string" && options.includes(value);
}

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function allowedDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value + "T00:00:00Z");
  if (Number.isNaN(day.valueOf()) || day.toISOString().slice(0, 10) !== value) return false;
  const today = studioDate();
  return value >= today && value <= addDays(today, bookingDays);
}

export function validateSubmission(input?: Record<string, unknown>) {
  if (!input || !validId(input.id) || !allowed(input.kind, requestKinds) || input.consent !== true) return;
  const { id } = input;
  const kind = input.kind as RequestKind;
  const name = clean(input.name);
  const contact = clean(input.contact);
  const message = clean(input.message);
  const details: Record<string, string | string[]> = {};
  if (name.length < 2 || name.length > 80 || message.length > 2000) return;
  if ((kind === "review" || kind === "contact") && message.length < 5) return;
  if (kind === "contact" && (contact.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))) return;
  if ((kind === "booking" || kind === "estimate") && (contact.length > 36 || !/^[+\d ()-]+$/.test(contact) || !/^\d{10,15}$/.test(contact.replace(/\D/g, "")))) return;

  if (kind === "review") {
    if (!allowed(input.rating, ["1", "2", "3", "4", "5"])) return;
    details.rating = input.rating;
  }
  if (kind === "estimate") {
    const areas = input.areas;
    if (!Array.isArray(areas) || !areas.length || areas.length > tattooAreas.length || !areas.every((area) => allowed(area, tattooAreas))) return;
    if (!allowed(input.color, tattooColors) || !allowed(input.sketch, sketchOptions) || !allowed(input.method, contactMethods)) return;
    details.areas = [...new Set(areas)] as string[];
    details.color = input.color;
    details.sketch = input.sketch;
    details.method = input.method;
  }
  if (kind === "booking") {
    if (!allowed(input.service, services.map((service) => service.id))) return;
    const date = clean(input.date);
    const time = clean(input.time);
    if ((date && !allowedDate(date)) || (time && (!date || !/^(?:09|1[0-9]):[0-5]\d$/.test(time)))) return;
    details.service = input.service;
    if (date) details.date = date;
    if (time) details.time = time;
  }
  return { id, kind, name, contact: kind === "review" ? "" : contact, message, details };
}
