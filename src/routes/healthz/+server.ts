import { getDb } from "#lib/server/context.js";
import { ping } from "#lib/server/db.js";

export async function GET() {
  await ping(getDb());
  return new Response("ok");
}
