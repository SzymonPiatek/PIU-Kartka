import type { CardInput } from './schema';
import { getTheme } from './themes';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function cardSubject(card: Pick<CardInput, 'senderName' | 'theme'>): string {
  const theme = getTheme(card.theme);
  return `${theme.emoji} ${card.senderName.trim()} przesyła Ci kartkę świąteczną`;
}

export function renderCardText(card: CardInput): string {
  const theme = getTheme(card.theme);
  return [
    theme.greeting,
    '',
    `Drogi/Droga ${card.recipientName.trim()},`,
    '',
    card.message.trim(),
    '',
    `— ${card.senderName.trim()}`,
  ].join('\n');
}

/** HTML kartki: tabele i style inline, żeby wyglądała tak samo w klientach pocztowych. */
export function renderCardHtml(card: CardInput): string {
  const t = getTheme(card.theme);
  const recipient = escapeHtml(card.recipientName.trim());
  const sender = escapeHtml(card.senderName.trim());
  const message = escapeHtml(card.message.trim()).replace(/\r?\n/g, '<br>');
  const ornaments = `${t.emoji}&nbsp;&nbsp;${t.emoji}&nbsp;&nbsp;${t.emoji}`;

  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(t.greeting)}</title>
</head>
<body style="margin:0;padding:0;background:${t.background};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${t.background};padding:32px 12px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${t.paper};border-radius:16px;border-top:8px solid ${t.accent};">
        <tr>
          <td style="padding:40px 36px 12px;text-align:center;font-size:28px;line-height:1;">${ornaments}</td>
        </tr>
        <tr>
          <td style="padding:8px 36px 0;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.2;color:${t.accent};font-weight:bold;">${escapeHtml(t.greeting)}</td>
        </tr>
        <tr>
          <td style="padding:28px 36px 0;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.6;color:${t.text};">${recipient},</td>
        </tr>
        <tr>
          <td style="padding:12px 36px 0;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.7;color:${t.text};">${message}</td>
        </tr>
        <tr>
          <td style="padding:28px 36px 40px;text-align:right;font-family:Georgia,'Times New Roman',serif;font-size:18px;font-style:italic;color:${t.accent};">${sender}</td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}
