import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { clearSessionCookie, getAdminUser } from "../../../lib/auth";
import { logAudit } from "../../../lib/db";
import { getRequestHostname, jsonResponse } from "../../../lib/http";

export const POST: APIRoute = async ({ request }) => {
  const user = await getAdminUser(request, env);
  if (user) {
    await logAudit(env, user.username, "logout", "session", null);
  }

  const headers = new Headers();
  headers.append("set-cookie", clearSessionCookie(getRequestHostname(request)));

  return jsonResponse({ ok: true }, { headers });
};
