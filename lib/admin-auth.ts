import { env } from "cloudflare:workers";
import { apiResponse } from "./availability";

export async function adminError(request: Request) {
  const secret = env.SCHEDULE_ADMIN_TOKEN;
  if (!secret || secret.length < 24) return apiResponse({ error: "Доступ администратора ещё не настроен." }, 503);
  const provided = request.headers.get("Authorization")?.match(/^Bearer ([\x21-\x7e]{1,512})$/)?.[1];
  if (!provided) return apiResponse({ error: "Введите ключ доступа." }, 401);

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const message = encoder.encode("studio-admin");
  const signature = await crypto.subtle.sign("HMAC", key, message);
  const supplied = await crypto.subtle.importKey("raw", encoder.encode(provided), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  if (!await crypto.subtle.verify("HMAC", supplied, signature, message)) {
    return apiResponse({ error: "Проверьте ключ доступа." }, 401);
  }
  return null;
}
