import "server-only";

const API = process.env.API_URL;

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message ?? `API error ${status}`);
    this.status = status;
    // أخطاء الـ validation (422) بشكل موحّد: { field: [messages] }
    this.errors = status === 422 ? (body?.errors ?? {}) : {};
  }
}

// دالة واحدة لكل الطلبات: Accept، timeout، token، وأخطاء موحدة
export async function fetchApi(path, { token, method = "GET", body, ...options } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    signal: AbortSignal.timeout(8000),
    headers: {
      Accept: "application/json",
      ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    ...options,
  });

  if (res.status === 204) return null;
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json);
  return json;
}
