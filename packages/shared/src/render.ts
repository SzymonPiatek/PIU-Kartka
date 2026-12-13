import type { CardContent } from './schema';
import { type CardTheme, getTheme } from './themes';

export interface RenderOptions {
  /** Link do strony z interaktywną kartką (wymagany dla motywów interactive). */
  cardUrl?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function cardSubject(card: Pick<CardContent, 'senderName' | 'theme'>): string {
  const theme = getTheme(card.theme);
  const sender = card.senderName.trim();
  return theme.kind === 'interactive'
    ? `${theme.emoji} ${sender} ma dla Ciebie świąteczną niespodziankę`
    : `${theme.emoji} ${sender} przesyła Ci kartkę świąteczną`;
}

export function renderCardText(card: CardContent, options: RenderOptions = {}): string {
  const theme = getTheme(card.theme);
  if (theme.kind === 'interactive') {
    return [
      `${card.recipientName.trim()},`,
      '',
      `czeka na Ciebie świąteczna niespodzianka od: ${card.senderName.trim()}.`,
      '',
      `Otwórz prezent: ${options.cardUrl ?? ''}`,
    ].join('\n');
  }
  return [theme.greeting, '', `${card.recipientName.trim()},`, '', card.message.trim(), '', `— ${card.senderName.trim()}`].join('\n');
}

const SERIF = "Georgia,'Times New Roman',serif";

function layout(t: CardTheme, title: string, rows: string): string {
  // Tło maila zostaje białe, kolor motywu tylko na bloku do 600 px (jak w typowych mailach).
  // Na telefonie blok wypełnia całą szerokość, bo aplikacje pocztowe pokazują mail od krawędzi.
  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>${escapeHtml(title)}</title>
<style>
  body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
  @media only screen and (max-width: 520px) {
    .outer { padding:0 !important; }
    .frame { border-radius:0 !important; padding:14px 10px !important; }
    .px { padding-left:20px !important; padding-right:20px !important; }
    .title { font-size:27px !important; }
    .body { font-size:16px !important; }
    .ornaments { font-size:22px !important; padding-top:28px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="outer" style="background:#ffffff;padding:16px 16px 24px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
        <tr>
          <td class="frame" style="background:${t.background};border-radius:20px;padding:28px 24px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${t.paper};border-radius:14px;border-top:8px solid ${t.accent};">
${rows}
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

function ornamentsRow(t: CardTheme): string {
  return `        <tr>
          <td class="px ornaments" style="padding:40px 36px 12px;text-align:center;font-size:28px;line-height:1;">${t.emoji}&nbsp;&nbsp;${t.emoji}&nbsp;&nbsp;${t.emoji}</td>
        </tr>`;
}

/** HTML maila: tabele i style inline, żeby wyglądał tak samo w klientach pocztowych. */
export function renderCardHtml(card: CardContent, options: RenderOptions = {}): string {
  const t = getTheme(card.theme);
  const recipient = escapeHtml(card.recipientName.trim());
  const sender = escapeHtml(card.senderName.trim());

  if (t.kind === 'interactive') {
    const href = escapeHtml(options.cardUrl ?? '#');
    return layout(
      t,
      cardSubject(card),
      `${ornamentsRow(t)}
        <tr>
          <td class="px title" style="padding:8px 36px 0;text-align:center;font-family:${SERIF};font-size:32px;line-height:1.2;color:${t.accent};font-weight:bold;">${recipient}, masz prezent!</td>
        </tr>
        <tr>
          <td class="px body" style="padding:20px 36px 0;text-align:center;font-family:${SERIF};font-size:18px;line-height:1.6;color:${t.text};">Czeka na Ciebie świąteczna niespodzianka od:<br><strong>${sender}</strong></td>
        </tr>
        <tr>
          <td class="px" align="center" style="padding:32px 36px 12px;">
            <a href="${href}" target="_blank" style="display:inline-block;padding:16px 32px;background:${t.accent};color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;text-decoration:none;border-radius:999px;">Otwórz prezent 🎁</a>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:8px 36px 40px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#8a7d80;">Kartka otworzy się w przeglądarce.</td>
        </tr>`,
    );
  }

  const message = escapeHtml(card.message.trim()).replace(/\r?\n/g, '<br>');
  return layout(
    t,
    t.greeting,
    `${ornamentsRow(t)}
        <tr>
          <td class="px title" style="padding:8px 36px 0;text-align:center;font-family:${SERIF};font-size:34px;line-height:1.2;color:${t.accent};font-weight:bold;">${escapeHtml(t.greeting)}</td>
        </tr>
        <tr>
          <td class="px body" style="padding:28px 36px 0;font-family:${SERIF};font-size:18px;line-height:1.6;color:${t.text};">${recipient},</td>
        </tr>
        <tr>
          <td class="px body" style="padding:12px 36px 0;font-family:${SERIF};font-size:17px;line-height:1.7;color:${t.text};">${message}</td>
        </tr>
        <tr>
          <td class="px" style="padding:28px 36px 40px;text-align:right;font-family:${SERIF};font-size:18px;font-style:italic;color:${t.accent};">${sender}</td>
        </tr>`,
  );
}
