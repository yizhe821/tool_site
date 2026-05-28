import { describe, expect, it } from "vitest";

import {
  createSessionCookie,
  hashPassword,
  readSessionCookie,
  signSession,
  verifyPassword,
  verifySession
} from "../src/lib/auth";
import type { AppEnv } from "../src/lib/types";

describe("auth", () => {
  it("hashes and verifies admin passwords", async () => {
    const hash = await hashPassword("secret-password");

    await expect(verifyPassword("secret-password", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("signs, reads and verifies session cookies", async () => {
    const env: AppEnv = { SESSION_SECRET: "test-secret" };
    const token = await signSession(env, "admin", 1_000);
    const cookie = createSessionCookie(token, "localhost");
    const request = new Request("http://localhost/admin", {
      headers: { cookie }
    });

    expect(readSessionCookie(request)).toBe(token);
    await expect(verifySession(env, token, 1_500)).resolves.toEqual({ username: "admin" });
  });

  it("rejects tampered and expired sessions", async () => {
    const env: AppEnv = { SESSION_SECRET: "test-secret" };
    const token = await signSession(env, "admin", 1_000);

    await expect(verifySession(env, `${token}tampered`, 1_500)).resolves.toBeNull();
    await expect(verifySession(env, token, 1_000 + 8 * 24 * 60 * 60 * 1000)).resolves.toBeNull();
  });
});
