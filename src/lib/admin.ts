import { getAdminUser } from "./auth";
import { errorResponse } from "./http";
import type { AppEnv, NavStatus, PublishStatus } from "./types";

export async function requireAdmin(request: Request, env: AppEnv) {
  const user = await getAdminUser(request, env);
  if (!user) {
    return {
      user: null,
      response: errorResponse("Unauthorized", 401)
    };
  }

  return {
    user,
    response: null
  };
}

export function normalizePublishStatus(value: unknown): PublishStatus {
  return value === "draft" ? "draft" : "published";
}

export function normalizeNavStatus(value: unknown): NavStatus {
  return value === "hidden" ? "hidden" : "published";
}

export function normalizeText(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function normalizeNullableText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function normalizeSortOrder(value: unknown, fallback = 1000) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : fallback;
}

export function normalizeTagsInput(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export function assertValidSlug(slug: string) {
  return /^[a-z0-9][a-z0-9/_-]*$/i.test(slug);
}

export function assertValidUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
