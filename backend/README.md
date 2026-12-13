# Warung UMKM API

REST API untuk aplikasi Warung UMKM: NestJS + PostgreSQL (Neon) + Prisma + JWT + LLM (Groq/Gemini).

```bash
npm install                      # otomatis menjalankan prisma generate
cp .env.example .env             # isi DATABASE_URL, DIRECT_URL, JWT_SECRET, LLM_API_KEY
npx prisma migrate dev           # buat/ubah tabel
npx prisma db seed               # data demo (owner@warung.id / Owner12345)
npm run start:dev                # http://localhost:3000  |  Swagger: http://localhost:3000/docs
```

| Perintah | Fungsi |
|---|---|
| `npm test` | Unit test (Jest, tanpa database) |
| `npm run test:cov` | Unit test + laporan coverage |
| `npm run test:e2e` | E2E test ke database di `.env` (membuat & menghapus data ujinya sendiri) |
| `npm run lint` | ESLint |

Dokumentasi lengkap (arsitektur, endpoint, deployment) ada di [README utama](../README.md).
