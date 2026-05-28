export function jsonResponse(data: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json; charset=utf-8");

  return new Response(JSON.stringify(data), {
    ...init,
    headers
  });
}

export function errorResponse(message: string, status = 400) {
  return jsonResponse({ ok: false, error: message }, { status });
}

export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function getRequestHostname(request: Request) {
  try {
    return new URL(request.url).hostname;
  } catch {
    return "";
  }
}
