import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { createSessionCookie, isAuthConfigured, signSession, verifyPassword } from "../../../lib/auth";
import { errorResponse, getRequestHostname, jsonResponse, readJson } from "../../../lib/http";
import type { AppEnv } from "../../../lib/types";

interface LoginPayload {
  username?: string;
  password?: string;
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const appEnv = env as AppEnv;
    if (!isAuthConfigured(appEnv)) {
      return errorResponse("Admin auth is not configured.", 500);
    }

    const payload = await readJson<LoginPayload>(request);
    if (!payload?.username || !payload.password) {
      return errorResponse("Username and password are required.", 400);
    }

    const passwordOk =
      payload.username === appEnv.ADMIN_USERNAME &&
      (await verifyPassword(payload.password, appEnv.ADMIN_PASSWORD_HASH ?? ""));

    if (!passwordOk) {
      return errorResponse("Invalid credentials.", 401);
    }

    const token = await signSession(appEnv, payload.username);
    const headers = new Headers();
    headers.append("set-cookie", createSessionCookie(token, getRequestHostname(request)));

    return jsonResponse(
      {
        ok: true,
        user: {
          username: payload.username
        }
      },
      { headers }
    );
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Login failed.", 500);
  }
};
