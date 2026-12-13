import type { CardContent } from '../schema';
import { esc, FONT, paragraphs, pixelArt, pixelBand, shell } from './kit';

export interface DesignInput {
  card: CardContent;
  title: string;
  cardUrl?: string;
  now: Date;
}

type Design = (input: DesignInput) => string;

const name = (v: string) => esc(v.trim());

// ---------------------------------------------------------------------------
// Pocztówka: tył starej kartki pocztowej. Ramka lotnicza, znaczek, stempel,
// życzenia „atramentem” po lewej, adres na liniach po prawej.
// ---------------------------------------------------------------------------
const POSTCARD = { card: '#EEF0EA', ink: '#1F3A93', red: '#C8102E', blue: '#1D4E9E', grey: '#7D857C', stamp: '#24614A' };

const STAMP_TREE = ['...w...', '..www..', '.wwwww.', '..www..', '.wwwww.', 'wwwwwww', '...w...'];

const pocztowka: Design = ({ card, title, now }) => {
  const c = POSTCARD;
  const stamp = `
    <table role="presentation" cellpadding="0" cellspacing="0" style="border:2px dashed #B9BEB4;background:#ffffff;">
      <tr><td style="padding:4px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="72" bgcolor="${c.stamp}" style="background:${c.stamp};">
          <tr><td style="padding:12px 0 4px;">${pixelArt(STAMP_TREE, { w: '#F4F1E6' }, 5)}</td></tr>
          <tr><td align="center" style="padding:2px 0 8px;font-family:${FONT.typewriter.stack};font-size:11px;font-weight:700;color:#F4F1E6;">1 zł</td></tr>
        </table>
      </td></tr>
    </table>`;
  const postmark = `
    <table role="presentation" cellpadding="0" cellspacing="0" class="hide-sm" style="border:2px solid #8C90A8;border-radius:50%;width:78px;height:78px;">
      <tr><td align="center" valign="middle" style="width:78px;height:78px;font-family:${FONT.typewriter.stack};font-size:12px;line-height:1.25;color:#6A6F8C;">24 XII<br>${now.getFullYear()}</td></tr>
    </table>`;
  const ruled = (content: string) =>
    `<tr><td style="height:40px;border-bottom:1px solid #A9B0A6;vertical-align:bottom;padding-bottom:2px;font-family:${FONT.hand.stack};font-size:28px;line-height:1;color:${c.ink};">${content}</td></tr>`;

  return shell(
    { title, fonts: ['postcard', 'hand', 'typewriter'], extraCss: '.pc-title{font-size:34px !important;} .pc-left{padding:0 0 22px !important;} .pc-right{padding:18px 0 0 !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${c.red}"
        style="background:${c.red};background-image:repeating-linear-gradient(135deg,${c.red} 0 14px,#ffffff 14px 22px,${c.blue} 22px 36px,#ffffff 36px 44px);border-radius:6px;">
      <tr><td style="padding:10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${c.card}" style="background:${c.card};">
          <tr>
            <td class="px" style="padding:28px 28px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="top" class="pc-title" style="font-family:${FONT.postcard.stack};font-size:44px;line-height:1;color:${c.red};">Wesołych<br>Świąt!</td>
                  <td valign="top" align="right" style="padding-left:12px;">
                    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                      <td valign="middle" style="padding-right:8px;">${postmark}</td>
                      <td valign="top">${stamp}</td>
                    </tr></table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" style="padding:20px 28px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td class="col pc-left" width="58%" valign="top" style="padding-right:22px;font-family:${FONT.hand.stack};color:${c.ink};">
                    ${paragraphs(card.message, `font-family:${FONT.hand.stack};font-size:23px;line-height:1.3;color:${c.ink};`)}
                    <p style="margin:6px 0 0;font-family:${FONT.hand.stack};font-size:28px;font-weight:700;color:${c.ink};">${name(card.senderName)}</p>
                  </td>
                  <td class="col pc-right rule-sm" width="42%" valign="top" style="padding-left:22px;border-left:1px solid #A9B0A6;color:#A9B0A6;">
                    <p style="margin:0;font-family:${FONT.typewriter.stack};font-size:13px;color:${c.grey};">Do:</p>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      ${ruled(name(card.recipientName))}
                      ${ruled('')}
                      ${ruled('')}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>`,
  );
};

// ---------------------------------------------------------------------------
// Sweter: świąteczny sweter. Pasy dzianego wzoru z „oczek”, gruby krój na granatowej wełnie.
// ---------------------------------------------------------------------------
const WOOL = { n: '#1B2A4E', e: '#EFE7D6', r: '#C1121F', g: '#2F7A55' };

const KNIT_DIAMONDS = ['eeeeeeee', 'nnnnnnnn', 'nnnnrnnn', 'nnnrrrnn', 'enrrerrn', 'nnnrrrnn', 'nnnnrnnn', 'nnnnnnnn', 'eeeeeeee'];
const KNIT_CHEVRON = ['eeeeee', 'nnnnnn', 'nnggnn', 'ngnngn', 'gnnnng', 'nnnnnn', 'eeeeee'];

const sweter: Design = ({ card, title }) =>
  shell(
    { title, fonts: ['chunky'], extraCss: '.sw-title{font-size:44px !important;} .sw-band td{height:6px !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${WOOL.n}" style="background:${WOOL.n};border-radius:18px;overflow:hidden;">
      <tr><td class="sw-band" style="padding:22px 0 0;">${pixelBand(KNIT_DIAMONDS, { ...WOOL, '.': WOOL.n }, 9, 7)}</td></tr>
      <tr>
        <td class="px sw-title" align="center" style="padding:36px 36px 8px;font-family:${FONT.chunky.stack};font-size:58px;font-weight:800;line-height:0.95;letter-spacing:-1px;color:${WOOL.e};">
          Wesołych<br>Świąt!
        </td>
      </tr>
      <tr>
        <td class="px" style="padding:24px 28px 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${WOOL.e}" style="background:${WOOL.e};border-radius:12px;">
            <tr><td class="px" style="padding:26px 28px 22px;font-family:${FONT.chunky.stack};color:${WOOL.n};">
              <p style="margin:0 0 12px;font-size:20px;font-weight:800;">${name(card.recipientName)},</p>
              ${paragraphs(card.message, `font-family:${FONT.chunky.stack};font-size:17px;font-weight:500;line-height:1.55;color:${WOOL.n};`)}
              <p style="margin:18px 0 0;text-align:right;font-size:19px;font-weight:800;color:${WOOL.r};">${name(card.senderName)}</p>
            </td></tr>
          </table>
        </td>
      </tr>
      <tr><td class="sw-band" style="padding:0 0 22px;">${pixelBand(KNIT_CHEVRON, { ...WOOL, '.': WOOL.n }, 12, 7)}</td></tr>
    </table>`,
  );

// ---------------------------------------------------------------------------
// Pierwsza gwiazdka: wigilijne niebo. Dużo ciemnego nieba, jedna złota gwiazda,
// śnieżny horyzont przechodzi w białe tło maila.
// ---------------------------------------------------------------------------
const NIGHT = { top: '#0B1533', mid: '#1B2B57', low: '#2E4275', star: '#F4C95D', text: '#DCE3F2', head: '#F5F2EA', snow: '#ffffff' };

const gwiazdka: Design = ({ card, title }) => {
  const n = NIGHT;
  return shell(
    { title, fonts: ['nightSerif'], extraCss: '.gw-title{font-size:44px !important;} .gw-pad{padding:36px 22px 0 !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${n.top}"
        style="background:${n.top};background-image:linear-gradient(180deg,${n.top} 0%,${n.mid} 62%,${n.low} 100%);border-radius:22px 22px 0 0;">
      <tr>
        <td class="gw-pad" style="padding:44px 44px 0;">
          <p style="margin:0;text-align:right;font-size:54px;line-height:1;color:${n.star};">&#10022;</p>
          <h1 class="gw-title" style="margin:8px 0 34px;font-family:${FONT.nightSerif.stack};font-style:italic;font-weight:400;font-size:58px;line-height:1;letter-spacing:-0.5px;color:${n.head};">Już pierwsza<br>gwiazdka.</h1>
          <p style="margin:0 0 14px;font-family:${FONT.nightSerif.stack};font-size:23px;color:${n.head};">${name(card.recipientName)},</p>
          ${paragraphs(card.message, `font-family:${FONT.nightSerif.stack};font-size:20px;line-height:1.5;color:${n.text};`)}
          <p style="margin:22px 0 0;font-family:${FONT.nightSerif.stack};font-style:italic;font-size:26px;color:${n.star};">${name(card.senderName)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding-top:36px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="62%" valign="bottom"><div style="height:46px;background:${n.snow};border-radius:0 100% 0 0 / 0 100% 0 0;"></div></td>
              <td width="38%" valign="bottom"><div style="height:26px;background:${n.snow};border-radius:100% 0 0 0 / 100% 0 0 0;"></div></td>
            </tr>
          </table>
        </td>
      </tr>
    </table>`,
  );
};

// ---------------------------------------------------------------------------
// Piernik: ciastko z lukrem. Ludzik z pikseli, lukier jako przerywany kontur.
// ---------------------------------------------------------------------------
const GINGER = { dough: '#8B5A2B', cookie: '#B8783D', icing: '#FFF8EE', pink: '#F28AB2', mint: '#7FD1AE', text: '#FFF1DE' };

const GINGERBREAD_MAN = [
  '....bbbbb....',
  '...bbbbbbb...',
  '...bwbbbwb...',
  '...bbbbbbb...',
  '...bbwwwbb...',
  '....bbbbb....',
  '.bbbbbbbbbbb.',
  'bwbwbbpbbwbwb',
  '.bbbbbbbbbbb.',
  '....bbmbb....',
  '....bbbbb....',
  '...bbbbbbb...',
  '..bbb...bbb..',
  '..bwb...bwb..',
  '..bbb...bbb..',
];

const piernik: Design = ({ card, title }) => {
  const g = GINGER;
  return shell(
    { title, fonts: ['rounded'], extraCss: '.pk-title{font-size:34px !important;} .pk-in{padding:26px 20px !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${g.dough}" style="background:${g.dough};border-radius:30px;">
      <tr><td style="padding:14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:4px dashed ${g.icing};border-radius:22px;">
          <tr><td class="pk-in" style="padding:34px 34px 30px;font-family:${FONT.rounded.stack};">
            ${pixelArt(GINGERBREAD_MAN, { b: g.cookie, w: g.icing, p: g.pink, m: g.mint }, 7)}
            <h1 class="pk-title" style="margin:22px 0 6px;text-align:center;font-family:${FONT.rounded.stack};font-weight:600;font-size:42px;line-height:1.05;color:${g.icing};">Słodkich Świąt!</h1>
            <div style="padding:6px 0 26px;">${pixelArt(['p.w.m.w.p.w.m.w.p'], { p: g.pink, w: g.icing, m: g.mint }, 6)}</div>
            <p style="margin:0 0 12px;font-size:20px;font-weight:600;color:${g.icing};">${name(card.recipientName)},</p>
            ${paragraphs(card.message, `font-family:${FONT.rounded.stack};font-size:17px;font-weight:500;line-height:1.55;color:${g.text};`)}
            <p style="margin:18px 0 0;text-align:right;font-size:20px;font-weight:600;color:${g.pink};">${name(card.senderName)}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>`,
  );
};

// ---------------------------------------------------------------------------
// Wycinanka: łowicka wycinanka. Symetryczny kwiat w nasyconych kolorach na czarnym papierze,
// warstwy kolorowego papieru na krawędziach.
// ---------------------------------------------------------------------------
const FOLK = { k: '#000000', m: '#E6007E', y: '#FFD400', g: '#2BB24C', b: '#2D6CDF', o: '#FF6A13', w: '#FFFFFF' };

const FOLK_FLOWER = [
  '......mmm......',
  '.....mmymm.....',
  '....mmyyymm....',
  '....myybyym....',
  '....mmyyymm....',
  '.oo..mmmmm..oo.',
  'oyyo...g...oyyo',
  '.oo.g..g..g.oo.',
  '.....g.g.g.....',
  '..g...ggg...g..',
  '.ggg...g...ggg.',
  '..g.g..g..g.g..',
  '.bb..g.g.g..bb.',
  'bmmb..ggg..bmmb',
  '.bb...ggg...bb.',
];

const FOLK_LAYERS = ['m', 'y', 'g', 'b'];

const wycinanka: Design = ({ card, title }) => {
  const f = FOLK;
  const layers = (order: string[]) =>
    order.map((c) => `<tr><td height="6" bgcolor="${f[c as keyof typeof f]}" style="font-size:0;line-height:0;"></td></tr>`).join('');
  return shell(
    { title, fonts: ['slab', 'chunky'], extraCss: '.wy-title{font-size:32px !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${f.k}" style="background:${f.k};">
      ${layers(FOLK_LAYERS)}
      <tr><td class="px" align="center" style="padding:40px 40px 34px;">
        ${pixelArt(FOLK_FLOWER, f, 10)}
        <h1 class="wy-title" style="margin:30px 0 22px;font-family:${FONT.slab.stack};font-weight:400;font-size:40px;line-height:1.1;color:${f.w};">Wesołych Świąt</h1>
        <p style="margin:0 0 12px;font-family:${FONT.chunky.stack};font-size:19px;font-weight:800;color:${f.y};">${name(card.recipientName)},</p>
        ${paragraphs(card.message, `font-family:${FONT.chunky.stack};font-size:17px;font-weight:500;line-height:1.6;color:${f.w};`)}
        <p style="margin:20px 0 0;font-family:${FONT.slab.stack};font-size:20px;color:${f.m};">${name(card.senderName)}</p>
      </td></tr>
      ${layers([...FOLK_LAYERS].reverse())}
    </table>`,
  );
};

// ---------------------------------------------------------------------------
// Kolęda: strona ze śpiewnika. Pięciolinia z nutami i wers „Bóg się rodzi”.
// ---------------------------------------------------------------------------
const SONG = { pine: '#1E3A2F', sheet: '#FFFFFF', line: '#9AAAA1', muted: '#5E6F66' };

const koleda: Design = ({ card, title }) => {
  const s = SONG;
  const staff = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center" style="height:52px;background-image:repeating-linear-gradient(180deg,transparent 0 9px,${s.line} 9px 10px);background-size:100% 50px;background-repeat:no-repeat;background-position:0 3px;font-family:${FONT.garamond.stack};font-size:30px;line-height:52px;letter-spacing:18px;color:${s.pine};">
        &#9833;<sup>&#9834;</sup>&#9835;<sub>&#9833;</sub>&#9834;<sup>&#9835;</sup>&#9833;
      </td></tr>
    </table>`;
  return shell(
    { title, fonts: ['garamond'], extraCss: '.ko-title{font-size:40px !important;} .ko-in{padding:30px 22px !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${s.pine}" style="background:${s.pine};border-radius:8px;">
      <tr><td style="padding:12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${s.sheet}" style="background:${s.sheet};border-radius:3px;">
          <tr><td class="ko-in" style="padding:40px 44px 36px;font-family:${FONT.garamond.stack};color:${s.pine};">
            ${staff}
            <p style="margin:10px 0 30px;text-align:center;font-style:italic;font-size:17px;color:${s.muted};">Bóg się rodzi, moc truchleje, Pan niebiosów obnażony</p>
            <h1 class="ko-title" style="margin:0 0 26px;text-align:center;font-family:${FONT.garamond.stack};font-weight:600;font-size:50px;line-height:1;color:${s.pine};">Wesołych Świąt</h1>
            <p style="margin:0 0 12px;font-size:22px;font-weight:600;">${name(card.recipientName)},</p>
            ${paragraphs(card.message, `font-family:${FONT.garamond.stack};font-size:20px;line-height:1.55;color:${s.pine};`)}
            <p style="margin:22px 0 0;text-align:right;font-style:italic;font-size:24px;">${name(card.senderName)}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>`,
  );
};

// ---------------------------------------------------------------------------
// Nowy Rok: kartka z kalendarza zdzieraka. Prawdziwy dzień tygodnia najbliższego 1 stycznia.
// ---------------------------------------------------------------------------
const CAL = { binding: '#2B2D42', red: '#D62839', ink: '#2B2D42', sheet: '#FFFFFF', edge: '#D5D8DE', under: '#ECEEF2' };
const WEEKDAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];

function nextNewYear(now: Date): Date {
  // Do 7 stycznia kartka mówi o właśnie minionym Nowym Roku.
  const year = now.getMonth() === 0 && now.getDate() <= 7 ? now.getFullYear() : now.getFullYear() + 1;
  return new Date(year, 0, 1);
}

const nowyRok: Design = ({ card, title, now }) => {
  const c = CAL;
  const day = nextNewYear(now);
  const ring = `<div style="width:14px;height:14px;border-radius:50%;background:#ffffff;margin:0 auto;"></div>`;
  return shell(
    { title, fonts: ['chunky', 'hand'], extraCss: '.cal-day{font-size:130px !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td bgcolor="${c.binding}" style="background:${c.binding};border-radius:12px 12px 0 0;padding:10px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="25%">${ring}</td><td width="50%"></td><td width="25%">${ring}</td>
        </tr></table>
      </td></tr>
      <tr><td bgcolor="${c.sheet}" style="background:${c.sheet};border:1px solid ${c.edge};border-top:0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td class="px" bgcolor="${c.red}" style="background:${c.red};padding:12px 28px;font-family:${FONT.chunky.stack};font-size:18px;font-weight:800;color:#ffffff;">styczeń ${day.getFullYear()}</td>
            <td bgcolor="${c.red}" align="right" class="px" style="background:${c.red};padding:12px 28px;font-family:${FONT.chunky.stack};font-size:16px;font-weight:500;color:#ffffff;">${WEEKDAYS[day.getDay()]}</td>
          </tr>
          <tr><td colspan="2" align="center" class="cal-day" style="padding:18px 0 0;font-family:${FONT.chunky.stack};font-size:168px;font-weight:800;line-height:0.95;letter-spacing:-6px;color:${c.ink};">1</td></tr>
          <tr><td colspan="2" align="center" class="px" style="padding:10px 28px 28px;font-family:${FONT.chunky.stack};font-size:24px;font-weight:800;color:${c.red};">Szczęśliwego Nowego Roku</td></tr>
          <tr><td colspan="2" style="border-top:2px dotted #B8BCC6;font-size:0;line-height:0;height:1px;">&nbsp;</td></tr>
          <tr><td colspan="2" class="px" style="padding:24px 32px 30px;font-family:${FONT.hand.stack};color:${c.ink};">
            <p style="margin:0 0 8px;font-family:${FONT.hand.stack};font-size:27px;font-weight:700;">${name(card.recipientName)},</p>
            ${paragraphs(card.message, `font-family:${FONT.hand.stack};font-size:24px;line-height:1.3;color:${c.ink};`)}
            <p style="margin:12px 0 0;text-align:right;font-family:${FONT.hand.stack};font-size:28px;font-weight:700;color:${c.red};">${name(card.senderName)}</p>
          </td></tr>
        </table>
      </td></tr>
      <tr><td align="center"><div style="height:5px;width:97%;background:${c.under};border-radius:0 0 6px 6px;"></div></td></tr>
      <tr><td align="center"><div style="height:5px;width:93%;background:#F4F5F8;border-radius:0 0 6px 6px;"></div></td></tr>
    </table>`,
  );
};

// ---------------------------------------------------------------------------
// Prezent (interaktywny): zawieszka na prezencie. Papier pakowy, czerwona wstążka,
// „Do / Od” pismem odręcznym i przycisk do strony z prezentem.
// ---------------------------------------------------------------------------
export const GIFT = { kraft: '#B98A5A', tag: '#F3E3C3', ribbon: '#B3122E', ink: '#2A1A0E', muted: '#7A5B3A' };

const prezent: Design = ({ card, title, cardUrl }) => {
  const g = GIFT;
  return shell(
    { title, fonts: ['hand', 'typewriter'], extraCss: '.pz-wrap{padding:40px 14px !important;} .pz-tag{padding:20px 22px 26px !important;}' },
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${g.kraft}"
        style="background:${g.kraft};background-image:linear-gradient(90deg,transparent 45%,${g.ribbon} 45%,${g.ribbon} 55%,transparent 55%);border-radius:10px;">
      <tr><td class="pz-wrap" align="center" style="padding:52px 40px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${g.tag}" style="max-width:400px;background:${g.tag};border-radius:18px;box-shadow:0 10px 24px rgba(60,30,10,0.35);">
          <tr><td align="center" style="padding:18px 0 0;">
            <div style="width:14px;height:14px;border-radius:50%;background:${g.kraft};border:4px solid #ffffff;"></div>
          </td></tr>
          <tr><td class="pz-tag" style="padding:22px 34px 32px;font-family:${FONT.typewriter.stack};color:${g.ink};">
            <p style="margin:0;font-size:13px;color:${g.muted};">Do:</p>
            <p style="margin:0 0 14px;font-family:${FONT.hand.stack};font-size:40px;font-weight:700;line-height:1.05;color:${g.ink};">${name(card.recipientName)}</p>
            <p style="margin:0;font-size:13px;color:${g.muted};">Od:</p>
            <p style="margin:0 0 22px;font-family:${FONT.hand.stack};font-size:32px;font-weight:700;line-height:1.05;color:${g.ink};">${name(card.senderName)}</p>
            <p style="margin:0 0 24px;font-size:15px;line-height:1.5;">W środku jest kartka z życzeniami. Rozpakuj ją, kiedy masz chwilę.</p>
            <a href="${esc(cardUrl ?? '#')}" target="_blank" style="display:inline-block;padding:14px 24px;background:${g.ribbon};border-radius:6px;font-family:${FONT.typewriter.stack};font-size:16px;font-weight:700;color:#ffffff;">Otwórz prezent</a>
            <p style="margin:16px 0 0;font-size:12px;color:${g.muted};">Prezent otworzy się w przeglądarce.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>`,
  );
};

export const DESIGNS = {
  pocztowka,
  sweter,
  gwiazdka,
  piernik,
  wycinanka,
  koleda,
  'nowy-rok': nowyRok,
  prezent,
} satisfies Record<string, Design>;
