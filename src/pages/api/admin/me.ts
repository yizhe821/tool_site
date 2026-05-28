import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { requireAdmin } from "../../../lib/admin";
import { jsonResponse } from "../../../lib/http";

export const GET: APIRoute = async ({ request }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  return jsonResponse({ ok: true, user: auth.user });
};
