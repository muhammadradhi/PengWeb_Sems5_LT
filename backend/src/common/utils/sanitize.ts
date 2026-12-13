import { Transform } from 'class-transformer';

export function bersihkanTeks(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  // eslint-disable-next-line no-control-regex
  const kontrol = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
  return value
    .replace(/<[^>]*>/g, '')
    .replace(kontrol, '')
    .trim();
}

export const Bersihkan = () =>
  Transform(({ value }: { value: unknown }) => bersihkanTeks(value));

export const NormalisasiEmail = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );
