import { createHmac, timingSafeEqual } from 'node:crypto';
import { type CardContent, cardContentSchema } from '@piukartka/shared';
import { config } from './config.js';

// Token = base64url(JSON treści kartki) ~ base64url(HMAC-SHA256).
// Bez bazy danych: kartka jest w linku, a podpis gwarantuje, że wystawiła ją ta aplikacja.
// Adres e-mail odbiorcy nie trafia do linku.

function sign(payload: string): string {
  return createHmac('sha256', config.cardSecret).update(payload).digest('base64url');
}

export function createCardToken(card: CardContent): string {
  const { recipientName, senderName, message, theme } = card;
  const payload = Buffer.from(JSON.stringify({ recipientName, senderName, message, theme })).toString('base64url');
  return `${payload}~${sign(payload)}`;
}

export function readCardToken(token: string): CardContent | null {
  const [payload, signature, ...rest] = token.split('~');
  if (!payload || !signature || rest.length > 0) return null;

  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  try {
    const parsed = cardContentSchema.safeParse(JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function cardUrl(card: CardContent): string {
  return `${config.appUrl}/k/${createCardToken(card)}`;
}
