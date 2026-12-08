import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { submissions } from "../../../db/schema";
import { apiResponse } from "../../../lib/availability";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const page = Math.max(1, Math.min(999, Number.parseInt(new URL(request.url).searchParams.get("page") || "", 10) || 1));
    const rows = await getDb().select({
      id: submissions.id, name: submissions.name, message: submissions.message,
      createdAt: submissions.createdAt, details: submissions.details,
    }).from(submissions).where(and(eq(submissions.kind, "review"), eq(submissions.status, "published")))
      .orderBy(desc(submissions.createdAt), desc(submissions.id)).limit(10).offset((page - 1) * 9);
    return apiResponse({ reviews: rows.slice(0, 9).map(({ details, ...review }) => ({ ...review, rating: Number(details.rating) })), next: rows.length > 9 });
  } catch (error) {
    console.error("Reviews could not be read", error);
    return apiResponse({ error: "Новые отзывы временно недоступны." }, 503);
  }
}
