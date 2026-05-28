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
import { createNavLink, listNavLinks, logAudit } from "../../../../lib/db";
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

export const GET: APIRoute = async ({ request }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const links = await listNavLinks(env, true);
  return jsonResponse({ ok: true, links });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const payload = await readJson<NavPayload>(request);
  if (!payload) {
    return errorResponse("Invalid JSON body.", 400);
  }

  const title = normalizeText(payload.title);
  const url = normalizeText(payload.url);
  if (!title || !assertValidUrl(url)) {
    return errorResponse("Valid title and URL are required.", 400);
  }

  const link = await createNavLink(env, {
    id: crypto.randomUUID(),
    title,
    url,
    category: normalizeText(payload.category, "常用"),
    description: normalizeNullableText(payload.description),
    icon: normalizeNullableText(payload.icon),
    status: normalizeNavStatus(payload.status),
    sortOrder: normalizeSortOrder(payload.sortOrder)
  });

  await logAudit(env, auth.user.username, "create_nav_link", "nav_link", link.id, link);
  return jsonResponse({ ok: true, link }, { status: 201 });
};
