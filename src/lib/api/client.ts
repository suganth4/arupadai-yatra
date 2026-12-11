import { randomUUID } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
export const hasBackend = Boolean(baseUrl);
export const isDemoMode =
  __DEV__ && !hasBackend && process.env.EXPO_PUBLIC_DEMO_MODE === 'true';
const storageKey = 'arupadai-yatra-backend-session';

export type ApiUser = {
  id: string;
  displayName: string;
  mobileNumber: string;
  locale: 'en' | 'ta';
};
export type Tokens = {
  accessToken: string;
  refreshToken: string;
  user: ApiUser;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

type ErrorEnvelope = {
  success: false;
  error?: { code: string; message: string };
};
type RequestOptions = {
  method?: 'POST' | 'PATCH';
  body?: Record<string, unknown> | FormData;
  auth?: boolean;
  key?: string;
};

let session: Tokens | null = null;
let onExpired: () => void = () => {};
let refreshInFlight: Promise<Tokens> | undefined;
let credentialsWrite = Promise.resolve();

function persist(refreshToken?: string) {
  if (Platform.OS === 'web') return Promise.resolve();
  const next = credentialsWrite.then(() =>
    refreshToken
      ? SecureStore.setItemAsync(
          storageKey,
          JSON.stringify({ baseUrl, refreshToken }),
        )
      : SecureStore.deleteItemAsync(storageKey),
  );
  credentialsWrite = next.catch(() => {});
  return next;
}

export async function startSession(tokens: Tokens) {
  session = tokens;
  await persist(tokens.refreshToken);
}

export async function clearSession() {
  session = null;
  await persist();
}

async function send<T>(
  path: string,
  { method, body, key }: RequestOptions = {},
  accessToken?: string,
): Promise<T> {
  if (!baseUrl) throw new ApiError('The yatra API is not configured.', 0);
  const multipart = body instanceof FormData;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (key) headers['Idempotency-Key'] = key;
  if (body && !multipart) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body && (multipart ? body : JSON.stringify(body)),
      signal: controller.signal,
    });
    const payload: { success: true; data: T } | ErrorEnvelope | undefined =
      await response.json().catch(() => undefined);
    if (response.ok && payload?.success) return payload.data;
    const error = payload?.success === false ? payload.error : undefined;
    throw new ApiError(
      error?.message ?? 'The yatra service returned an unexpected response.',
      response.status,
      error?.code,
    );
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      'Could not reach the yatra service. Check your connection and try again.',
      0,
    );
  } finally {
    clearTimeout(timer);
  }
}

async function refresh(refreshToken: string, previous: Tokens | null) {
  try {
    const next = await send<Tokens>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    });
    if (session !== previous)
      throw new ApiError('Your session changed. Please try again.', 401);
    await startSession(next);
    return next;
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      session === previous
    ) {
      onExpired();
      await clearSession();
    }
    throw error;
  }
}

export async function restoreSession(expired: () => void) {
  onExpired = expired;
  if (session) return session;
  if (Platform.OS === 'web') return null;
  const raw = await SecureStore.getItemAsync(storageKey);
  if (!raw) return null;
  const saved: { baseUrl?: string; refreshToken?: string } = JSON.parse(raw);
  if (saved.baseUrl !== baseUrl || !saved.refreshToken) return null;
  try {
    return await refresh(saved.refreshToken, null);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function api<T>(path: string, options: RequestOptions = {}) {
  if (options.auth === false) return send<T>(path, options);
  const previous = session;
  if (!previous) throw new ApiError('Sign in to continue.', 401);
  try {
    return await send<T>(path, options, previous.accessToken);
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      error.status !== 401 ||
      !session ||
      session.user.id !== previous.user.id
    )
      throw error;
    if (session === previous) {
      refreshInFlight ??= refresh(previous.refreshToken, previous).finally(
        () => {
          refreshInFlight = undefined;
        },
      );
      await refreshInFlight;
    }
    const current = session;
    if (!current || current.user.id !== previous.user.id) throw error;
    return send<T>(path, options, current.accessToken);
  }
}

const pendingWrites = new Map<string, string>();

export async function write<T>(
  path: string,
  method: 'POST' | 'PATCH',
  body?: RequestOptions['body'],
  uploadKey?: string,
) {
  const fingerprint = JSON.stringify([
    session?.user.id,
    method,
    path,
    uploadKey ?? body,
  ]);
  const key = pendingWrites.get(fingerprint) ?? randomUUID();
  pendingWrites.set(fingerprint, key);
  try {
    const data = await api<T>(path, { method, body, key });
    pendingWrites.delete(fingerprint);
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status >= 400 && error.status < 500)
      pendingWrites.delete(fingerprint);
    throw error;
  }
}

export async function allPages<T>(path: string) {
  const items: T[] = [];
  let cursor: string | null = null;
  do {
    const page: { items: T[]; nextCursor: string | null } = await api(
      `${path}?limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
    );
    items.push(...page.items);
    cursor = page.nextCursor;
  } while (cursor);
  return items;
}

export function isStaleTripError(error: unknown): error is ApiError & {
  code: 'STALE_VERSION' | 'STALE_FINANCE_REVISION';
} {
  return (
    error instanceof ApiError &&
    (error.code === 'STALE_VERSION' || error.code === 'STALE_FINANCE_REVISION')
  );
}

export function apiMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (isStaleTripError(error))
      return 'This yatra changed on another device. Refresh and reopen this form before trying again.';
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : 'The yatra service could not complete the request.';
}
