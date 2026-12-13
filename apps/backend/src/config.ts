import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// apps/backend/.env, niezależnie od katalogu, z którego uruchomiono proces.
// Zmienne już ustawione w środowisku mają pierwszeństwo przed plikiem.
const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Brak zmiennej środowiskowej ${name} (zobacz apps/backend/.env.example)`);
  }
  return value;
}

function optionalFrom(name: string): string | undefined {
  const value = process.env[name]?.trim();
  if (!value) return undefined;
  const address = value.match(/<([^<>]+)>$/)?.[1] ?? value;
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address)) {
    throw new Error(`${name} ma niepoprawny adres: "${address}". Użyj "adres@domena" albo "Nazwa <adres@domena>".`);
  }
  return value;
}

function cardSecret(): string {
  const value = process.env.CARD_SECRET?.trim();
  if (value) return value;
  console.warn('⚠ Brak CARD_SECRET: używam losowego sekretu, linki do kartek interaktywnych przestaną działać po restarcie.');
  return randomBytes(32).toString('hex');
}

function appUrl(): string {
  const value = (process.env.APP_URL?.trim() || 'http://localhost:5173').replace(/\/+$/, '');
  if (/localhost|127\.0\.0\.1/.test(value)) {
    console.warn(`⚠ APP_URL=${value}: linki do kartek interaktywnych zadziałają tylko na tym komputerze.`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3001),
  courierUrl: required('COURIER_URL'),
  courierApiKey: required('COURIER_API_KEY'),
  courierFrom: optionalFrom('COURIER_FROM'),
  appUrl: appUrl(),
  cardSecret: cardSecret(),
  sendLimitPerHour: Number(process.env.SEND_LIMIT_PER_HOUR ?? 10),
};
