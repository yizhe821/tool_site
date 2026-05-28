import { describe, expect, it } from "vitest";

import { createSessionCookie, signSession } from "../src/lib/auth";
import { requireAdmin } from "../src/lib/admin";
import type { AppEnv } from "../src/lib/types";

describe("admin guard", () => {
  it("returns 401 without a valid session", async () => {
    const env: AppEnv = { SESSION_SECRET: "test-secret" };
    const result = await requireAdmin(new Request("http://localhost/admin"), env);

    expect(result.user).toBeNull();
    expect(result.response?.status).toBe(401);
  });

  it("accepts a signed session cookie", async () => {
    const env: AppEnv = { SESSION_SECRET: "test-secret" };
    const token = await signSession(env, "admin");
    const result = await requireAdmin(
      new Request("http://localhost/admin", {
        headers: {
          cookie: createSessionCookie(token, "localhost")
        }
      }),
      env
    );

    expect(result.user).toEqual({ username: "admin" });
    expect(result.response).toBeNull();
  });
});
