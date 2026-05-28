import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { requireAdmin } from "../../../../lib/admin";
import { jsonResponse } from "../../../../lib/http";
import { listTutorials } from "../../../../lib/tutorials";

export const GET: APIRoute = async ({ request }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const tutorials = await listTutorials(env, true);
  return jsonResponse({ ok: true, tutorials });
};
