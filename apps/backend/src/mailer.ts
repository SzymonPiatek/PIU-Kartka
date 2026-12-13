import { createClient } from '@szymonpiatek/courier';
import { type CardInput, cardSubject, renderCardHtml, renderCardText } from '@piukartka/shared';
import { config } from './config.js';

const courier = createClient({
  baseUrl: config.courierUrl,
  apiKey: config.courierApiKey,
});

export async function sendCard(card: CardInput, idempotencyKey?: string) {
  return courier.messages.send(
    {
      to: card.to,
      from: config.courierFrom,
      subject: cardSubject(card),
      html: renderCardHtml(card),
      text: renderCardText(card),
    },
    { idempotencyKey },
  );
}
