const WAJIB = ['DATABASE_URL', 'JWT_SECRET'] as const;

export function validasiEnv(config: Record<string, unknown>) {
  const kurang = WAJIB.filter((key) => !config[key]);
  if (kurang.length > 0) {
    throw new Error(
      `Environment variable belum diisi: ${kurang.join(', ')}. Lihat .env.example`,
    );
  }

  const secret = String(config.JWT_SECRET);
  if (config.NODE_ENV === 'production' && secret.length < 32) {
    throw new Error('JWT_SECRET minimal 32 karakter di production');
  }
  return config;
}
