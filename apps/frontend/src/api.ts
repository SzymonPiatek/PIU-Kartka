import type { ApiError, CardInput, SendCardResponse } from '@piukartka/shared';

export class SendError extends Error {
  constructor(
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function sendCard(card: CardInput, idempotencyKey: string): Promise<SendCardResponse> {
  let res: Response;
  try {
    res = await fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(card),
    });
  } catch {
    throw new SendError('Brak połączenia z serwerem.');
  }

  const body = (await res.json().catch(() => null)) as SendCardResponse | ApiError | null;
  if (!res.ok) {
    const err = body as ApiError | null;
    throw new SendError(err?.error ?? `Błąd serwera (${res.status})`, err?.fields);
  }
  return body as SendCardResponse;
}
