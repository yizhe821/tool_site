import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { isAuthConfigured } from "../../lib/auth";
import { jsonResponse } from "../../lib/http";
import type { AppEnv } from "../../lib/types";

export const GET: APIRoute = async () => {
  const appEnv = env as AppEnv;
  return jsonResponse({
    ok: true,
    service: "tool-site",
    time: new Date().toISOString(),
    db: Boolean(appEnv.DB),
    auth: isAuthConfigured(appEnv)
  });
};
