import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import {
  assertValidUrl,
  normalizeNavStatus,
  normalizeNullableText,
  normalizeSortOrder,
  normalizeText,
  requireAdmin
} from "../../../../lib/admin";
import { deleteNavLink, getNavLink, logAudit, updateNavLink } from "../../../../lib/db";
import { errorResponse, jsonResponse, readJson } from "../../../../lib/http";

interface NavPayload {
  title?: unknown;
  url?: unknown;
  category?: unknown;
  description?: unknown;
  icon?: unknown;
  status?: unknown;
  sortOrder?: unknown;
}

export const GET: APIRoute = async ({ request, params }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const id = params.id ?? "";
  const link = await getNavLink(env, id);
  if (!link) {
    return errorResponse("Navigation link not found.", 404);
  }

  return jsonResponse({ ok: true, link });
};

export const PUT: APIRoute = async ({ request, params }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const id = params.id ?? "";
  const payload = await readJson<NavPayload>(request);
  if (!payload) {
    return errorResponse("Invalid JSON body.", 400);
  }

  const title = normalizeText(payload.title);
  const url = normalizeText(payload.url);
  if (!title || !assertValidUrl(url)) {
    return errorResponse("Valid title and URL are required.", 400);
  }

  const link = await updateNavLink(env, id, {
    title,
    url,
    category: normalizeText(payload.category, "常用"),
    description: normalizeNullableText(payload.description),
    icon: normalizeNullableText(payload.icon),
    status: normalizeNavStatus(payload.status),
    sortOrder: normalizeSortOrder(payload.sortOrder)
  });

  if (!link) {
    return errorResponse("Navigation link not found.", 404);
  }

  await logAudit(env, auth.user.username, "update_nav_link", "nav_link", link.id, link);
  return jsonResponse({ ok: true, link });
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const id = params.id ?? "";
  const deleted = await deleteNavLink(env, id);
  if (!deleted) {
    return errorResponse("Navigation link not found.", 404);
  }

  await logAudit(env, auth.user.username, "delete_nav_link", "nav_link", id);
  return jsonResponse({ ok: true });
};
