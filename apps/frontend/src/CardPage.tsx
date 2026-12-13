import { useEffect, useState } from 'react';
import type { CardContent } from '@piukartka/shared';
import { fetchCard } from './api';
import { GiftCard } from './GiftCard';

type State = { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'ok'; card: CardContent };

export function CardPage({ token }: { token: string }) {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    fetchCard(token)
      .then((card) => {
        setState({ kind: 'ok', card });
        document.title = `Kartka od: ${card.senderName}`;
      })
      .catch((err: Error) => setState({ kind: 'error', message: err.message }));
  }, [token]);

  if (state.kind === 'loading') return <div className="page-message">Rozpakowujemy kartkę…</div>;
  if (state.kind === 'error') {
    return (
      <div className="page-message">
        <p>{state.message}</p>
        <a href="/">Wyślij własną kartkę</a>
      </div>
    );
  }

  return (
    <div className="card-page">
      <GiftCard card={state.card} footer={<a href="/">Wyślij własną kartkę →</a>} />
    </div>
  );
}
