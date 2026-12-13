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

export const config = {
  port: Number(process.env.PORT ?? 3001),
  courierUrl: required('COURIER_URL'),
  courierApiKey: required('COURIER_API_KEY'),
  courierFrom: optionalFrom('COURIER_FROM'),
  sendLimitPerHour: Number(process.env.SEND_LIMIT_PER_HOUR ?? 10),
};
