import type { ApiError, AppMeta, CardContent, CardInput, SendCardResponse } from '@piukartka/shared';

export class SendError extends Error {
  constructor(
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new SendError('Brak połączenia z serwerem.');
  }
  const body = (await res.json().catch(() => null)) as T | ApiError | null;
  if (!res.ok) {
    const err = body as ApiError | null;
    throw new SendError(err?.error ?? `Błąd serwera (${res.status})`, err?.fields);
  }
  return body as T;
}

export function sendCard(card: CardInput, idempotencyKey: string): Promise<SendCardResponse> {
  return request('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(card),
  });
}

export function fetchCard(token: string): Promise<CardContent> {
  return request(`/api/cards/${encodeURIComponent(token)}`);
}

export function fetchMeta(): Promise<AppMeta> {
  return request('/api/meta');
}
