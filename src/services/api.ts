// ---------------------------------------------------------------------------
// api — small fetch wrapper that auto-attaches the auth token stored in
// localStorage and surfaces server errors as thrown Error("...") so calling
// code can catch + toast them in one place.
// ---------------------------------------------------------------------------

const TOKEN_KEY = 'tpfl_token';

export const tokenStore = {
  get: (): string | null =>
    typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export type ApiOptions = Omit<RequestInit, 'body'> & {
  body?: any; // JSON-serialised automatically when not a string/FormData
  auth?: boolean; // default true — set false for /auth/login, /auth/register
};

export async function api<T = any>(url: string, opts: ApiOptions = {}): Promise<T> {
  const { auth = true, body, headers, ...rest } = opts;
  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(headers as Record<string, string> | undefined),
  };
  let finalBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (body instanceof FormData || typeof body === 'string') {
      finalBody = body as BodyInit;
    } else {
      finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json';
      finalBody = JSON.stringify(body);
    }
  }
  if (auth) {
    const t = tokenStore.get();
    if (t) finalHeaders['Authorization'] = `Bearer ${t}`;
  }
  const res = await fetch(url, { ...rest, headers: finalHeaders, body: finalBody });
  const ct = res.headers.get('content-type') || '';
  const isJson = ct.includes('application/json');
  const payload = isJson ? await res.json().catch(() => ({})) : await res.text();
  if (!res.ok) {
    const msg =
      (isJson && (payload as any)?.error) ||
      (typeof payload === 'string' && payload) ||
      `Request failed (${res.status})`;
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return payload as T;
}

// Variant that returns null on 404 instead of throwing — handy for
// "may or may not exist" lookups (single session by code, etc.)
export async function apiOptional<T = any>(url: string, opts: ApiOptions = {}): Promise<T | null> {
  try {
    return await api<T>(url, opts);
  } catch (e: any) {
    if (e?.status === 404) return null;
    throw e;
  }
}
