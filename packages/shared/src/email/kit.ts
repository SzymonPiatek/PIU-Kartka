// Klocki do maili: tabele, style inline, zero obrazków (Gmail blokuje data: i SVG).

export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Tekst z akapitami: puste linie dzielą akapity, pojedyncze dają <br>. */
export function paragraphs(text: string, style: string): string {
  return esc(text.trim())
    .split(/\n\s*\n/)
    .map((p) => `<p style="margin:0 0 14px;${style}">${p.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/**
 * Kroje z Google Fonts. Apple Mail i iOS Mail je wczytają; Gmail i Outlook pokażą zapasowe
 * z listy, dlatego każdy stos kończy się bezpiecznym krojem systemowym o podobnym charakterze.
 */
export const FONT = {
  hand: { family: 'Caveat:wght@500;700', stack: "'Caveat','Bradley Hand','Segoe Print','Comic Sans MS',cursive" },
  typewriter: { family: 'Courier+Prime:wght@400;700', stack: "'Courier Prime','Courier New',Courier,monospace" },
  postcard: { family: 'Shrikhand', stack: "'Shrikhand','Georgia',serif" },
  chunky: { family: 'Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800', stack: "'Bricolage Grotesque','Arial Black','Helvetica Neue',Arial,sans-serif" },
  nightSerif: { family: 'Instrument+Serif:ital@0;1', stack: "'Instrument Serif','Iowan Old Style','Palatino Linotype',Georgia,serif" },
  rounded: { family: 'Fredoka:wght@500;600', stack: "'Fredoka','Arial Rounded MT Bold','Trebuchet MS',sans-serif" },
  slab: { family: 'Alfa+Slab+One', stack: "'Alfa Slab One','Rockwell','Courier New',serif" },
  garamond: { family: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500', stack: "'Cormorant Garamond','Garamond','Baskerville',Georgia,serif" },
} as const;

export type FontKey = keyof typeof FONT;

/** Pixel art z komórek tabeli o stałym rozmiarze. Znak spoza palety = przezroczysta komórka. */
export function pixelArt(rows: string[], palette: Record<string, string>, size: number): string {
  const body = rows
    .map(
      (row) =>
        `<tr>${[...row]
          .map((c) => `<td width="${size}" height="${size}"${palette[c] ? ` bgcolor="${palette[c]}"` : ''} style="font-size:0;line-height:0;"></td>`)
          .join('')}</tr>`,
    )
    .join('');
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="border-collapse:collapse;margin:0 auto;">${body}</table>`;
}

/** Pas wzoru na całą szerokość: motyw powtarzany `repeat` razy, komórki w procentach. */
export function pixelBand(motif: string[], palette: Record<string, string>, repeat: number, rowHeight: number): string {
  const cols = motif[0]!.length * repeat;
  const w = (100 / cols).toFixed(3);
  const body = motif
    .map(
      (row) =>
        `<tr>${row
          .repeat(repeat)
          .split('')
          .map((c) => `<td width="${w}%" height="${rowHeight}" bgcolor="${palette[c] ?? palette['.']}" style="font-size:0;line-height:0;"></td>`)
          .join('')}</tr>`,
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;table-layout:fixed;">${body}</table>`;
}

export interface ShellOptions {
  title: string;
  fonts: FontKey[];
  /** Kolor tła pod blokiem kartki (zwykle biały, jak w kliencie pocztowym). */
  page?: string;
  extraCss?: string;
}

/** Szkielet maila: biała strona, blok kartki do 600 px; na telefonie od krawędzi do krawędzi. */
export function shell(opts: ShellOptions, card: string): string {
  const families = opts.fonts.map((f) => `family=${FONT[f].family}`).join('&');
  const page = opts.page ?? '#ffffff';
  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<title>${esc(opts.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?${families}&display=swap" rel="stylesheet">
<style>
  body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
  a { text-decoration:none; }
  @media only screen and (max-width: 520px) {
    .outer { padding:0 !important; }
    .px { padding-left:20px !important; padding-right:20px !important; }
    .col { display:block !important; width:100% !important; box-sizing:border-box; }
    .hide-sm { display:none !important; }
    .rule-sm { border-left:0 !important; border-top:1px solid currentColor !important; }
    ${opts.extraCss ?? ''}
  }
</style>
</head>
<body style="margin:0;padding:0;background:${page};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="outer" style="background:${page};padding:16px 12px 24px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
        <tr><td>${card}</td></tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}
