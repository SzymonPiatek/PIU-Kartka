import { createClient } from '@szymonpiatek/courier';
import { type CardInput, cardSubject, isInteractive, renderCardHtml, renderCardText } from '@piukartka/shared';
import { cardUrl } from './cardLink.js';
import { config } from './config.js';

const courier = createClient({
  baseUrl: config.courierUrl,
  apiKey: config.courierApiKey,
});

export async function sendCard(card: CardInput, idempotencyKey?: string) {
  const options = isInteractive(card.theme) ? { cardUrl: cardUrl(card) } : {};
  return courier.messages.send(
    {
      to: card.to,
      from: config.courierFrom,
      subject: cardSubject(card),
      html: renderCardHtml(card, options),
      text: renderCardText(card, options),
    },
    { idempotencyKey },
  );
}
