import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { listNavLinks } from "../../lib/db";
import { jsonResponse } from "../../lib/http";

export const GET: APIRoute = async () => {
  const links = await listNavLinks(env, false);
  return jsonResponse({ ok: true, links });
};
