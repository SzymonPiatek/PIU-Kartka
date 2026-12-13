import { type CSSProperties, type ReactNode, useEffect, useMemo, useState } from 'react';
import { type CardContent, getTheme } from '@piukartka/shared';
import './gift.css';

type Stage = 'closed' | 'opening' | 'open';

// Deterministyczne „losowe” wartości, żeby płatki nie skakały przy każdym renderze.
function seeded(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function GiftCard({ card, footer }: { card: CardContent; footer?: ReactNode }) {
  const t = getTheme(card.theme);
  const [stage, setStage] = useState<Stage>('closed');

  useEffect(() => {
    if (stage !== 'opening') return;
    const id = setTimeout(() => setStage('open'), prefersReducedMotion() ? 0 : 1100);
    return () => clearTimeout(id);
  }, [stage]);

  const flakes = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: seeded(i, 1) * 100,
        size: 4 + seeded(i, 2) * 8,
        duration: 7 + seeded(i, 3) * 9,
        delay: -seeded(i, 4) * 16,
        drift: (seeded(i, 5) - 0.5) * 80,
      })),
    [],
  );

  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        angle: (i / 28) * 360 + seeded(i, 6) * 10,
        distance: 120 + seeded(i, 7) * 140,
        color: ['#f2c14e', '#ffffff', t.accent, '#7fd1b9', '#ff8fa3'][i % 5],
        rotate: seeded(i, 8) * 720,
      })),
    [t.accent],
  );

  const style = {
    '--bg': t.background,
    '--paper': t.paper,
    '--accent': t.accent,
    '--ink': t.text,
  } as CSSProperties;

  return (
    <div className={`gift-scene stage-${stage}`} style={style}>
      <div className="snow" aria-hidden>
        {flakes.map((f, i) => (
          <span
            key={i}
            style={
              {
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                '--drift': `${f.drift}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {stage !== 'open' && (
        <div className="gift-wrap">
          <p className="gift-to">{card.recipientName}, to dla Ciebie!</p>
          <button
            type="button"
            className="gift"
            onClick={() => setStage('opening')}
            disabled={stage === 'opening'}
            aria-label="Otwórz prezent"
          >
            <span className="lid">
              <span className="bow" />
            </span>
            <span className="box" />
            {stage === 'opening' && (
              <span className="confetti" aria-hidden>
                {confetti.map((c, i) => (
                  <span
                    key={i}
                    style={
                      {
                        background: c.color,
                        '--angle': `${c.angle}deg`,
                        '--distance': `${c.distance}px`,
                        '--spin': `${c.rotate}deg`,
                      } as CSSProperties
                    }
                  />
                ))}
              </span>
            )}
          </button>
          <p className="gift-hint">{stage === 'closed' ? 'Dotknij prezentu, aby go otworzyć' : ' '}</p>
        </div>
      )}

      {stage === 'open' && (
        <article className="gift-card" aria-live="polite">
          <div className="gift-card-ornament" aria-hidden>
            🎄 ⭐ 🎄
          </div>
          <h1>{t.greeting}</h1>
          <p className="gift-card-to">{card.recipientName},</p>
          <p className="gift-card-message">{card.message}</p>
          <p className="gift-card-from">{card.senderName}</p>
          <div className="gift-card-actions">
            <button type="button" className="link-btn" onClick={() => setStage('closed')}>
              ↺ Zapakuj jeszcze raz
            </button>
            {footer}
          </div>
        </article>
      )}
    </div>
  );
}
