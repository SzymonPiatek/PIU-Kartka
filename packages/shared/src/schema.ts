import { z } from 'zod';
import { THEME_IDS } from './themes';

z.config(z.locales.pl());

export const cardSchema = z.object({
  to: z.email('Podaj poprawny adres e-mail'),
  recipientName: z.string().trim().min(1, 'Podaj imię odbiorcy').max(60, 'Maksymalnie 60 znaków'),
  senderName: z.string().trim().min(1, 'Podaj swoje imię').max(60, 'Maksymalnie 60 znaków'),
  message: z.string().trim().min(1, 'Napisz życzenia').max(1000, 'Maksymalnie 1000 znaków'),
  theme: z.enum(THEME_IDS),
});

export type CardInput = z.infer<typeof cardSchema>;

export interface SendCardResponse {
  id: string;
  status: string;
}

export interface ApiError {
  error: string;
  fields?: Record<string, string>;
}
