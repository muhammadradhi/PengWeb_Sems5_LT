# Warung UMKM — Frontend

React 19 + Vite + Tailwind CSS 4 + React Router. Frontend dari UTS yang sekarang terhubung ke backend NestJS.

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3000
npm run dev              # http://localhost:5173
npm run build            # hasil build di dist/
npm run lint
```

Struktur tambahan untuk Tugas Besar II:

| File | Fungsi |
|---|---|
| `src/lib/api.js` | Klien HTTP: menambahkan header `Authorization: Bearer`, mengubah error API menjadi pesan, logout otomatis saat 401 |
| `src/context/AuthProvider.jsx`, `src/hooks/useAuth.js` | State login (login, register, logout, ubah profil warung) |
| `src/Components/ProtectedRoute.jsx` | Halaman dashboard hanya bisa dibuka setelah login |
| `src/hooks/useData.js` | Ambil data API + status memuat/error |
| `src/Layouts/DashboardLayout.jsx` | Header & navigasi bersama semua halaman dashboard |
| `src/Components/Organisms/AsistenAI.jsx` | Chat Asisten Warung (LLM) |
| `src/Components/Organisms/InsightAI.jsx` | Kartu analisis penjualan (LLM) di Beranda |
| `src/Components/Organisms/PesananForm.jsx` | Form kasir untuk membuat pesanan |
| `vercel.json` | Rewrite SPA agar refresh di `/menu` dll. tidak 404 di Vercel |
