# PiuKartka 🎄

Prosta aplikacja do wysyłania świątecznych kartek mailem. Monorepo na npm workspaces:

```
apps/
  backend/    Express 5 – API, wysyłka przez Couriera (@szymonpiatek/courier)
  frontend/   React 19 + Vite – formularz z podglądem kartki na żywo
packages/
  shared/     motywy, walidacja (zod) i renderowanie HTML kartki – wspólne dla obu stron
```

Podgląd we frontendzie i mail używają tej samej funkcji `renderCardHtml`, więc odbiorca dostaje dokładnie to, co widać w podglądzie. Podgląd pokazuje mail w ramce laptopa, tabletu albo telefonu, w prawdziwej szerokości ekranu.

## Motywy

Motywy są w `packages/shared/src/themes.ts`. Są dwa rodzaje:

- **static**: cała kartka jest w mailu.
- **interactive** (np. „Prezent”): mail zawiera zaproszenie z przyciskiem, który prowadzi do strony `/k/<token>`. Tam odbiorca rozpakowuje prezent i widzi kartkę. Token to treść kartki podpisana HMAC (`CARD_SECRET`), więc nie ma bazy danych, nikt nie podrobi kartki na Twojej domenie, a adres e-mail odbiorcy nie trafia do linku. Linki działają u odbiorcy tylko wtedy, gdy `APP_URL` jest publicznym adresem aplikacji.

## Start

```bash
npm install
cp apps/backend/.env.example apps/backend/.env   # uzupełnij COURIER_URL i COURIER_API_KEY
npm run dev                                       # API :3001, frontend :5173 (proxy /api)
```

## Produkcja

```bash
npm run build   # buduje frontend do apps/frontend/dist
npm start       # backend serwuje API i zbudowany frontend na PORT
```

## API

| Metoda | Ścieżka       | Opis                                                                 |
| ------ | ------------- | -------------------------------------------------------------------- |
| GET    | `/api/health` | `{ ok: true }`                                                       |
| GET    | `/api/themes` | lista motywów                                                        |
| GET    | `/api/meta`   | nazwa i adres nadawcy widoczne u odbiorcy                            |
| GET    | `/api/cards/:token` | treść kartki interaktywnej (404 przy złym podpisie)            |
| POST   | `/api/cards`  | `{ to, recipientName, senderName, message, theme }` → `202 { id, status }` |

`POST /api/cards` przyjmuje opcjonalny nagłówek `Idempotency-Key` (przekazywany do Couriera) i ma limit wysyłek na IP (`SEND_LIMIT_PER_HOUR`, domyślnie 10/h). Błąd walidacji zwraca `400 { error, fields }`.

## Skrypty

- `npm run dev` – backend i frontend jednocześnie
- `npm run typecheck` – TypeScript we wszystkich pakietach
- `npm run build` / `npm start`
