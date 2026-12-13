import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express, { type ErrorRequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { CourierError } from '@szymonpiatek/courier';
import { type ApiError, type AppMeta, cardSchema, type SendCardResponse, THEMES } from '@piukartka/shared';
import { readCardToken } from './cardLink.js';
import { config } from './config.js';
import { sendCard } from './mailer.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/themes', (_req, res) => {
  res.json(THEMES);
});

app.get('/api/meta', (_req, res) => {
  const from = config.courierFrom;
  const match = from?.match(/^\s*"?([^"<]*?)"?\s*<([^<>]+)>\s*$/);
  const meta: AppMeta = {
    fromName: (match?.[1] || match?.[2] || from || 'PiuKartka').trim(),
    fromAddress: match?.[2] ?? from ?? null,
  };
  res.json(meta);
});

app.get('/api/cards/:token', (req, res) => {
  const card = readCardToken(req.params.token);
  if (!card) {
    res.status(404).json({ error: 'Nie znaleziono kartki. Sprawdź, czy link jest kompletny.' } satisfies ApiError);
    return;
  }
  res.json(card);
});

const sendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: config.sendLimitPerHour,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Za dużo kartek naraz. Spróbuj ponownie później.' } satisfies ApiError,
});

app.post('/api/cards', sendLimiter, async (req, res) => {
  const parsed = cardSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      fields[key] ??= issue.message;
    }
    res.status(400).json({ error: 'Popraw zaznaczone pola', fields } satisfies ApiError);
    return;
  }

  const idempotencyKey = req.get('Idempotency-Key') ?? undefined;

  try {
    const result = await sendCard(parsed.data, idempotencyKey);
    res.status(202).json({ id: result.id, status: result.status } satisfies SendCardResponse);
  } catch (err) {
    if (err instanceof CourierError) {
      console.error('Courier error', err.status, err.code, err.message);
      if (err.status === 401 || err.status === 403) {
        console.error('→ Sprawdź COURIER_API_KEY w apps/backend/.env (klucz z panelu Couriera, przypisany do konta SMTP).');
      }
      const status = err.retryable ? 503 : 502;
      if (err.retryAfter) res.set('Retry-After', String(err.retryAfter));
      res.status(status).json({ error: 'Nie udało się wysłać kartki. Spróbuj ponownie za chwilę.' } satisfies ApiError);
      return;
    }
    throw err;
  }
});

// Produkcyjnie: po `npm run build` backend serwuje też zbudowany frontend.
const webDist = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
if (existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile('index.html', { root: webDist }));
}

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Wewnętrzny błąd serwera' } satisfies ApiError);
};
app.use(errorHandler);
