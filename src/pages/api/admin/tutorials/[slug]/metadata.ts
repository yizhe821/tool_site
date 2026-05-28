import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import {
  assertValidSlug,
  normalizeNullableText,
  normalizePublishStatus,
  normalizeSortOrder,
  normalizeTagsInput,
  normalizeText,
  requireAdmin
} from "../../../../../lib/admin";
import { getTutorialMeta, logAudit, upsertTutorialMeta } from "../../../../../lib/db";
import { errorResponse, jsonResponse, readJson } from "../../../../../lib/http";

interface TutorialMetaPayload {
  category?: unknown;
  tags?: unknown;
  status?: unknown;
  sortOrder?: unknown;
  summaryOverride?: unknown;
}

export const GET: APIRoute = async ({ request, params }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const slug = params.slug ?? "";
  if (!assertValidSlug(slug)) {
    return errorResponse("Invalid tutorial slug.", 400);
  }

  const metadata = await getTutorialMeta(env, slug);
  return jsonResponse({ ok: true, metadata });
};

export const PUT: APIRoute = async ({ request, params }) => {
  const auth = await requireAdmin(request, env);
  if (auth.response) {
    return auth.response;
  }

  const slug = params.slug ?? "";
  if (!assertValidSlug(slug)) {
    return errorResponse("Invalid tutorial slug.", 400);
  }

  const payload = await readJson<TutorialMetaPayload>(request);
  if (!payload) {
    return errorResponse("Invalid JSON body.", 400);
  }

  const metadata = await upsertTutorialMeta(env, {
    slug,
    category: normalizeText(payload.category, "教程"),
    tags: normalizeTagsInput(payload.tags),
    status: normalizePublishStatus(payload.status),
    sortOrder: normalizeSortOrder(payload.sortOrder),
    summaryOverride: normalizeNullableText(payload.summaryOverride)
  });

  await logAudit(env, auth.user.username, "update_tutorial_meta", "tutorial", slug, metadata);
  return jsonResponse({ ok: true, metadata });
};
