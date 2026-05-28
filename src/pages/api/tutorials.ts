import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { jsonResponse } from "../../lib/http";
import { listTutorials } from "../../lib/tutorials";

export const GET: APIRoute = async () => {
  const tutorials = await listTutorials(env, false);
  return jsonResponse({ ok: true, tutorials });
};
