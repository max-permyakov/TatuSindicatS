import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { submissions } from "../../../../db/schema";
import { adminError } from "../../../../lib/admin-auth";
import { apiResponse } from "../../../../lib/availability";
import { readRequest, validId } from "../../../../lib/submission-validation";
import { requestKinds, type RequestKind } from "../../../../lib/submissions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await adminError(request);
  if (denied) return denied;
  const search = new URL(request.url).searchParams;
  const kind = search.get("kind") as RequestKind | null;
  if (!kind || !requestKinds.includes(kind)) return apiResponse({ error: "Выберите раздел." }, 400);
  const page = Math.max(1, Math.min(999, Number.parseInt(search.get("page") || "", 10) || 1));
  const rows = await getDb().select().from(submissions).where(eq(submissions.kind, kind))
    .orderBy(desc(submissions.createdAt), desc(submissions.id)).limit(21).offset((page - 1) * 20);
  return apiResponse({ rows: rows.slice(0, 20), next: rows.length > 20 });
}

export async function PATCH(request: Request) {
  const denied = await adminError(request);
  if (denied) return denied;
  const body = await readRequest(request);
  if (!body || !validId(body.id) || typeof body.status !== "string") return apiResponse({ error: "Неверный запрос." }, 400);

  const db = getDb();
  const [record] = await db.select({ kind: submissions.kind, status: submissions.status }).from(submissions)
    .where(eq(submissions.id, body.id)).limit(1);
  if (!record) return apiResponse({ error: "Запись не найдена." }, 404);
  const valid = record.kind === "review" ? ["pending", "published", "rejected"] : ["new", "processed"];
  if (!valid.includes(body.status)) return apiResponse({ error: "Выберите допустимый статус." }, 400);
  const [updated] = await db.update(submissions).set({ status: body.status })
    .where(and(eq(submissions.id, body.id), eq(submissions.status, record.status))).returning();
  if (!updated) return apiResponse({ error: "Запись уже обновлена. Перезагрузите список." }, 409);
  return apiResponse({ row: updated });
}
