import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { konfigurasiApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';
import { LlmService } from '../src/ai/llm.service';

describe('Warung UMKM API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const unik = Date.now();
  const emailA = `e2e-a-${unik}@test.id`;
  const emailB = `e2e-b-${unik}@test.id`;
  const password = 'Rahasia123';
  let tokenA = '';
  let tokenB = '';
  let menuId = 0;
  let pesananId = 0;

  const akun = (email: string) => ({
    nama: 'Penguji',
    email,
    password,
    namaWarung: 'Warung E2E',
    kategoriUsaha: 'warteg',
    alamat: 'Jl. Uji No. 1',
  });

  beforeAll(async () => {
    const modul = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(LlmService)
      .useValue({ chat: jest.fn().mockResolvedValue('Deskripsi buatan AI.') })
      .compile();

    app = modul.createNestApplication();
    konfigurasiApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [emailA, emailB] } },
    });
    await app.close();
  });

  const http = () => request(app.getHttpServer());
  const authA = () => ({ Authorization: `Bearer ${tokenA}` });

  it('GET /health -> 200 dan database terhubung', () =>
    http()
      .get('/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.database).toBe('ok');
      }));

  describe('Auth', () => {
    it('endpoint terlindungi tanpa token -> 401', () =>
      http().get('/menu').expect(401));

    it('register dengan password lemah -> 400', () =>
      http()
        .post('/auth/register')
        .send({ ...akun(emailA), password: 'pendek' })
        .expect(400));

    it('register -> 201 + token, password tidak ikut dikirim', async () => {
      const res = await http()
        .post('/auth/register')
        .send(akun(emailA))
        .expect(201);
      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.user.password).toBeUndefined();
      expect(res.body.user.role).toBe('OWNER');
    });

    it('register email yang sama -> 409', () =>
      http().post('/auth/register').send(akun(emailA)).expect(409));

    it('login password salah -> 401', () =>
      http()
        .post('/auth/login')
        .send({ email: emailA, password: 'Salah12345' })
        .expect(401));

    it('login -> 200 (email tidak peka huruf besar)', async () => {
      const res = await http()
        .post('/auth/login')
        .send({ email: emailA.toUpperCase(), password })
        .expect(200);
      tokenA = res.body.accessToken;

      const b = await http()
        .post('/auth/register')
        .send(akun(emailB))
        .expect(201);
      tokenB = b.body.accessToken;
    });

    it('GET /auth/me -> profil user', () =>
      http()
        .get('/auth/me')
        .set(authA())
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe(emailA);
        }));

    it('owner tidak boleh membuka endpoint admin -> 403', () =>
      http().get('/users').set(authA()).expect(403));
  });

  describe('Menu', () => {
    it('POST /menu -> 201, teks disanitasi', async () => {
      const res = await http()
        .post('/menu')
        .set(authA())
        .send({
          nama: '<script>x</script>Soto Ayam',
          harga: 15000,
          stokAwal: 5,
          kategori: 'Makanan Utama',
        })
        .expect(201);
      expect(res.body).toMatchObject({
        nama: 'xSoto Ayam',
        stok: 5,
        stokAwal: 5,
      });
      menuId = res.body.id;
    });

    it('validasi DTO: kategori salah & properti asing -> 400', async () => {
      const res = await http()
        .post('/menu')
        .set(authA())
        .send({ nama: 'A', harga: -1, kategori: 'Sepatu', admin: true })
        .expect(400);
      expect(res.body.message).toEqual(
        expect.arrayContaining(['property admin should not exist']),
      );
    });

    it('menu milik warung lain tidak bisa diakses -> 404', () =>
      http()
        .get(`/menu/${menuId}`)
        .set({ Authorization: `Bearer ${tokenB}` })
        .expect(404));

    it('id bukan angka -> 400', () =>
      http().get('/menu/abc').set(authA()).expect(400));
  });

  describe('Pesanan', () => {
    it('POST /pesanan -> 201, total dihitung server, stok berkurang', async () => {
      const res = await http()
        .post('/pesanan')
        .set(authA())
        .send({
          namaPelanggan: 'Budi',
          metodePembayaran: 'QRIS',
          items: [{ menuId, jumlah: 2, keterangan: 'Pedas' }],
        })
        .expect(201);
      expect(res.body.total).toBe(30000);
      expect(res.body.kode).toMatch(/^ORD-\d{3,}$/);
      pesananId = res.body.id;

      const menu = await http().get(`/menu/${menuId}`).set(authA()).expect(200);
      expect(menu.body.stok).toBe(3);
    });

    it('stok tidak cukup -> 400 dan stok tidak berubah', async () => {
      await http()
        .post('/pesanan')
        .set(authA())
        .send({
          namaPelanggan: 'Ani',
          metodePembayaran: 'Tunai',
          items: [{ menuId, jumlah: 10 }],
        })
        .expect(400);
      const menu = await http().get(`/menu/${menuId}`).set(authA());
      expect(menu.body.stok).toBe(3);
    });

    it('status tidak boleh melompat -> 400; Baru -> Diproses -> 200', async () => {
      await http()
        .patch(`/pesanan/${pesananId}/status`)
        .set(authA())
        .send({ status: 'Selesai' })
        .expect(400);
      const res = await http()
        .patch(`/pesanan/${pesananId}/status`)
        .set(authA())
        .send({ status: 'Diproses' })
        .expect(200);
      expect(res.body.status).toBe('Diproses');
    });

    it('pesanan yang sudah diproses tidak bisa dibatalkan -> 400', () =>
      http().delete(`/pesanan/${pesananId}`).set(authA()).expect(400));

    it('GET /pesanan mendukung pagination', async () => {
      const res = await http()
        .get('/pesanan?aktif=true&limit=1')
        .set(authA())
        .expect(200);
      expect(res.body.meta).toMatchObject({
        page: 1,
        limit: 1,
        total: 1,
        totalNilai: 30000,
      });
      expect(res.body.data).toHaveLength(1);
    });

    it('GET /pesanan/statistik -> ringkasan harian', async () => {
      const res = await http()
        .get('/pesanan/statistik')
        .set(authA())
        .expect(200);
      expect(res.body.jumlahPesanan).toBe(1);
      expect(res.body.perStatus.Diproses).toBe(1);
      expect(res.body.penjualan7Hari).toHaveLength(7);
    });

    it('query tanggal tidak valid -> 400', () =>
      http().get('/pesanan?dari=2026-02-31').set(authA()).expect(400));

    it('warung tutup -> pesanan baru ditolak 409', async () => {
      await http()
        .patch('/users/me')
        .set(authA())
        .send({ isOpen: false })
        .expect(200);
      await http()
        .post('/pesanan')
        .set(authA())
        .send({
          namaPelanggan: 'C',
          metodePembayaran: 'QRIS',
          items: [{ menuId, jumlah: 1 }],
        })
        .expect(409);
      await http()
        .patch('/users/me')
        .set(authA())
        .send({ isOpen: true })
        .expect(200);
    });
  });

  describe('AI', () => {
    it('POST /ai/deskripsi-menu -> 200', () =>
      http()
        .post('/ai/deskripsi-menu')
        .set(authA())
        .send({ nama: 'Soto Ayam', kategori: 'Makanan Utama' })
        .expect(200)
        .expect({ deskripsi: 'Deskripsi buatan AI.' }));

    it('POST /ai/asisten tanpa pertanyaan -> 400', () =>
      http().post('/ai/asisten').set(authA()).send({}).expect(400));
  });
});
