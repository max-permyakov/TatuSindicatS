import { count, eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { photoLikes } from "../../../db/schema";
import { apiResponse } from "../../../lib/availability";
import { findPhoto } from "../../../lib/content";
import { studioPhotoLikes } from "../../../lib/gallery";
import { readRequest, validId } from "../../../lib/submission-validation";

export const dynamic = "force-dynamic";
const cookieName = "studio_gallery";
const year = 60 * 60 * 24 * 365;

async function reaction(request: Request, vote: boolean) {
  const url = new URL(request.url);
  const slug = vote ? (await readRequest(request))?.photo : url.searchParams.get("photo");
  const photo = typeof slug === "string" && slug.length < 190 ? findPhoto(slug) : undefined;
  if (!photo) return apiResponse({ error: "Фото не найдено." }, 404);

  const oldVisitor = request.headers.get("Cookie")?.match(new RegExp("(?:^|;\\s*)" + cookieName + "=([^;]+)"))?.[1];
  const visitor = validId(oldVisitor) ? oldVisitor : crypto.randomUUID();

  try {
    const db = getDb();
    if (vote) {
      await db.insert(photoLikes).values({ photo: photo.image, visitor }).onConflictDoNothing();
    }
    const [stats] = await db.select({
      total: count(),
      voted: sql<number>`coalesce(max(case when ${photoLikes.visitor} = ${visitor} then 1 else 0 end), 0)`,
    }).from(photoLikes).where(eq(photoLikes.photo, photo.image));
    const response = apiResponse({ count: studioPhotoLikes(photo) + (stats?.total ?? 0), liked: Boolean(stats?.voted) });
    if (oldVisitor !== visitor) {
      response.headers.append("Set-Cookie", cookieName + "=" + visitor + "; Path=/api/photo-likes; HttpOnly; SameSite=Lax; Max-Age=" + year
        + (url.protocol === "https:" ? "; Secure" : ""));
    }
    return response;
  } catch (error) {
    console.error("Could not read gallery reactions", error);
    return apiResponse({ error: "Отметки временно недоступны." }, 503);
  }
}

export function GET(request: Request) {
  return reaction(request, false);
}

export function POST(request: Request) {
  return reaction(request, true);
}
