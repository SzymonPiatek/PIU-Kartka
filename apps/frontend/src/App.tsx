import { type FormEvent, type ReactNode, useMemo, useState } from 'react';
import { type CardInput, cardSchema, renderCardHtml, THEMES } from '@piukartka/shared';
import { sendCard, SendError } from './api';

const EMPTY: CardInput = {
  to: '',
  recipientName: '',
  senderName: '',
  message: 'Zdrowych, spokojnych i radosnych Świąt Bożego Narodzenia oraz wszystkiego dobrego w Nowym Roku!',
  theme: 'choinka',
};

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; to: string }
  | { kind: 'error'; message: string };

export function App() {
  const [card, setCard] = useState<CardInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  // Ten sam klucz przy ponowieniu tej samej kartki: Courier nie wyśle jej dwa razy.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const previewHtml = useMemo(
    () =>
      renderCardHtml({
        ...card,
        recipientName: card.recipientName || 'Imię odbiorcy',
        senderName: card.senderName || 'Twoje imię',
        message: card.message || 'Tu pojawią się Twoje życzenia…',
      }),
    [card],
  );

  function update<K extends keyof CardInput>(key: K, value: CardInput[K]) {
    setCard((c) => ({ ...c, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
    setIdempotencyKey(crypto.randomUUID());
    if (status.kind !== 'sending') setStatus({ kind: 'idle' });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = cardSchema.safeParse(card);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
      setErrors(fieldErrors);
      return;
    }

    setStatus({ kind: 'sending' });
    try {
      await sendCard(parsed.data, idempotencyKey);
      setStatus({ kind: 'sent', to: parsed.data.to });
      setCard((c) => ({ ...c, to: '', recipientName: '' }));
      setIdempotencyKey(crypto.randomUUID());
    } catch (err) {
      if (err instanceof SendError) {
        setErrors(err.fields);
        setStatus({ kind: 'error', message: err.message });
      } else {
        setStatus({ kind: 'error', message: 'Coś poszło nie tak.' });
      }
    }
  }

  return (
    <main className="layout">
      <section className="panel">
        <header>
          <h1>PiuKartka</h1>
          <p className="lead">Wyślij komuś bliskiemu świąteczną kartkę prosto na maila.</p>
        </header>

        <form onSubmit={onSubmit} noValidate>
          <fieldset className="themes">
            <legend>Motyw</legend>
            {THEMES.map((t) => (
              <label key={t.id} className={card.theme === t.id ? 'theme active' : 'theme'}>
                <input
                  type="radio"
                  name="theme"
                  value={t.id}
                  checked={card.theme === t.id}
                  onChange={() => update('theme', t.id)}
                />
                <span className="swatch" style={{ background: t.background, borderColor: t.accent }}>
                  {t.emoji}
                </span>
                {t.name}
              </label>
            ))}
          </fieldset>

          <Field label="Imię odbiorcy" error={errors.recipientName}>
            <input
              value={card.recipientName}
              onChange={(e) => update('recipientName', e.target.value)}
              placeholder="np. Babcia Zosia"
              maxLength={60}
            />
          </Field>

          <Field label="E-mail odbiorcy" error={errors.to}>
            <input
              type="email"
              value={card.to}
              onChange={(e) => update('to', e.target.value)}
              placeholder="zosia@example.com"
              autoComplete="email"
            />
          </Field>

          <Field label="Życzenia" error={errors.message} hint={`${card.message.length}/1000`}>
            <textarea
              value={card.message}
              onChange={(e) => update('message', e.target.value)}
              rows={6}
              maxLength={1000}
            />
          </Field>

          <Field label="Podpis" error={errors.senderName}>
            <input
              value={card.senderName}
              onChange={(e) => update('senderName', e.target.value)}
              placeholder="np. Szymon"
              autoComplete="given-name"
              maxLength={60}
            />
          </Field>

          <button type="submit" disabled={status.kind === 'sending'}>
            {status.kind === 'sending' ? 'Wysyłanie…' : 'Wyślij kartkę'}
          </button>

          <p className="status" role="status" aria-live="polite">
            {status.kind === 'sent' && <span className="ok">Kartka do {status.to} jest w drodze! 🎁</span>}
            {status.kind === 'error' && <span className="err">{status.message}</span>}
          </p>
        </form>
      </section>

      <section className="preview" aria-label="Podgląd kartki">
        <iframe title="Podgląd kartki" srcDoc={previewHtml} sandbox="" />
      </section>
    </main>
  );
}

function Field(props: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className={props.error ? 'field invalid' : 'field'}>
      <span className="field-label">
        {props.label}
        {props.hint && <small>{props.hint}</small>}
      </span>
      {props.children}
      {props.error && <span className="field-error">{props.error}</span>}
    </label>
  );
}
