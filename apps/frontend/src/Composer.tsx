import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react';
import {
  type AppMeta,
  type CardInput,
  cardSchema,
  cardSubject,
  getTheme,
  renderCardHtml,
  THEMES,
} from '@piukartka/shared';
import { fetchMeta, sendCard, SendError } from './api';
import { BrowserChrome, DEVICES, type Device, DeviceFrame, EmailFrame, MailClient } from './DevicePreview';
import { GiftCard } from './GiftCard';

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

type View = 'mail' | 'page';

export function Composer() {
  const [card, setCard] = useState<CardInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  // Ten sam klucz przy ponowieniu tej samej kartki: Courier nie wyśle jej dwa razy.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [device, setDevice] = useState<Device>('mobile');
  const [view, setView] = useState<View>('mail');
  const [meta, setMeta] = useState<AppMeta>({ fromName: 'PiuKartka', fromAddress: null });

  useEffect(() => {
    fetchMeta().then(setMeta).catch(() => {});
  }, []);

  const theme = getTheme(card.theme);
  const interactive = theme.kind === 'interactive';

  const previewCard = useMemo(
    () => ({
      ...card,
      recipientName: card.recipientName.trim() || 'Imię odbiorcy',
      senderName: card.senderName.trim() || 'Twoje imię',
      message: card.message.trim() || 'Tu pojawią się Twoje życzenia…',
    }),
    [card],
  );
  const previewHtml = useMemo(() => renderCardHtml(previewCard, { cardUrl: '#open-card' }), [previewCard]);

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

  const activeView: View = interactive ? view : 'mail';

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
            <div className="theme-grid">
              {THEMES.map((t) => (
                <label key={t.id} className={card.theme === t.id ? 'theme active' : 'theme'} title={t.greeting}>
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
                  <span className="theme-name">{t.name}</span>
                  {t.kind === 'interactive' && <span className="badge">interaktywny</span>}
                </label>
              ))}
            </div>
            {interactive && (
              <p className="theme-note">
                ✨ Odbiorca dostanie mail z przyciskiem „Otwórz prezent”. W przeglądarce rozpakuje paczkę i zobaczy
                kartkę z życzeniami.
              </p>
            )}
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

      <section className="preview" aria-label="Podgląd">
        <div className="preview-toolbar">
          <Segmented
            label="Urządzenie"
            value={device}
            onChange={setDevice}
            options={(Object.keys(DEVICES) as Device[]).map((d) => ({ value: d, label: DEVICES[d].label }))}
          />
          {interactive && (
            <Segmented
              label="Widok"
              value={activeView}
              onChange={setView}
              options={[
                { value: 'mail', label: 'Mail' },
                { value: 'page', label: 'Strona prezentu' },
              ]}
            />
          )}
        </div>

        <DeviceFrame device={device}>
          {activeView === 'mail' ? (
            <MailClient
              device={device}
              subject={cardSubject(previewCard)}
              fromName={meta.fromName}
              fromAddress={meta.fromAddress}
              to={card.to}
            >
              <EmailFrame key={device} html={previewHtml} onOpenCard={() => setView('page')} />
            </MailClient>
          ) : (
            <BrowserChrome device={device} url={`${window.location.host}/k/…`}>
              <GiftCard card={previewCard} />
            </BrowserChrome>
          )}
        </DeviceFrame>
        <p className="preview-note">
          {activeView === 'mail'
            ? 'Podgląd w prawdziwej szerokości ekranu. Klienty pocztowe mogą nieznacznie różnić się czcionkami.'
            : 'Tak odbiorca zobaczy prezent po kliknięciu w link z maila. Kliknij paczkę, aby ją otworzyć.'}
        </p>
      </section>
    </main>
  );
}

function Segmented<T extends string>(props: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={props.value === o.value}
          className={props.value === o.value ? 'active' : ''}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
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
