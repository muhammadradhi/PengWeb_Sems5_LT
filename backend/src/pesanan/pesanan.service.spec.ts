import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { kodePesanan, PesananService } from './pesanan.service';
import { CreatePesananDto } from './dto/create-pesanan.dto';

describe('PesananService', () => {
  const prisma = {
    user: { findUnique: jest.fn() },
    menu: { findMany: jest.fn(), updateMany: jest.fn() },
    pesanan: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      aggregate: jest.fn(),
      groupBy: jest.fn(),
    },
    pesananItem: { groupBy: jest.fn() },
    $transaction: jest.fn(),
  };
  let service: PesananService;
  const USER = 3;

  const daftarMenu = [
    { id: 1, nama: 'Soto', harga: 15000, stok: 5, userId: USER },
    { id: 2, nama: 'Es Teh', harga: 5000, stok: 1, userId: USER },
  ];
  const dto: CreatePesananDto = {
    namaPelanggan: 'Budi',
    metodePembayaran: 'QRIS',
    items: [
      { menuId: 1, jumlah: 2 },
      { menuId: 2, jumlah: 1, keterangan: 'Es sedikit' },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((arg: unknown) =>
      typeof arg === 'function'
        ? (arg as (tx: typeof prisma) => unknown)(prisma)
        : Promise.all(arg as Promise<unknown>[]),
    );
    service = new PesananService(prisma as unknown as PrismaService);
    prisma.user.findUnique.mockResolvedValue({ isOpen: true });
    prisma.menu.findMany.mockResolvedValue(daftarMenu);
    prisma.pesanan.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: 12, ...data, items: data.items.create }),
    );
  });

  it('kodePesanan memformat id menjadi ORD-xxx', () => {
    expect(kodePesanan(7)).toBe('ORD-007');
    expect(kodePesanan(1234)).toBe('ORD-1234');
  });

  describe('create', () => {
    it('menghitung total dari harga di database dan mengurangi stok', async () => {
      prisma.menu.updateMany.mockResolvedValue({ count: 1 });

      const hasil = await service.create(USER, dto);

      expect(hasil.total).toBe(2 * 15000 + 5000);
      expect(hasil.kode).toBe('ORD-012');
      expect(prisma.menu.updateMany).toHaveBeenCalledWith({
        where: { id: 1, userId: USER, stok: { gte: 2 } },
        data: { stok: { decrement: 2 } },
      });
      expect(hasil.items[1]).toMatchObject({
        namaMenu: 'Es Teh',
        harga: 5000,
        keterangan: 'Es sedikit',
      });
    });

    it('menjumlahkan kebutuhan stok untuk menu yang dipesan dua kali', async () => {
      prisma.menu.updateMany.mockResolvedValue({ count: 1 });
      await service.create(USER, {
        ...dto,
        items: [
          { menuId: 1, jumlah: 2 },
          { menuId: 1, jumlah: 3 },
        ],
      });
      expect(prisma.menu.updateMany).toHaveBeenCalledTimes(1);
      expect(prisma.menu.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1, userId: USER, stok: { gte: 5 } },
        }),
      );
    });

    it('400 jika stok tidak cukup', async () => {
      prisma.menu.updateMany
        .mockResolvedValueOnce({ count: 1 })
        .mockResolvedValueOnce({ count: 0 });
      await expect(service.create(USER, dto)).rejects.toThrow(
        new BadRequestException(
          'Stok "Es Teh" tidak cukup (tersisa 1, diminta 1)',
        ),
      );
      expect(prisma.pesanan.create).not.toHaveBeenCalled();
    });

    it('404 jika ada menu yang bukan milik warung ini', async () => {
      prisma.menu.findMany.mockResolvedValue([daftarMenu[0]]);
      await expect(service.create(USER, dto)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('409 jika warung sedang tutup', async () => {
      prisma.user.findUnique.mockResolvedValue({ isOpen: false });
      await expect(service.create(USER, dto)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('ubahStatus', () => {
    const pesanan = { id: 4, status: 'Siap', userId: USER, items: [] };

    it('Siap -> Selesai mengisi waktuSelesai', async () => {
      prisma.pesanan.findFirst.mockResolvedValue(pesanan);
      prisma.pesanan.update.mockResolvedValue({
        ...pesanan,
        status: 'Selesai',
      });

      await service.ubahStatus(USER, 4, 'Selesai');

      const data = prisma.pesanan.update.mock.calls[0][0].data;
      expect(data.status).toBe('Selesai');
      expect(data.waktuSelesai).toBeInstanceOf(Date);
    });

    it('400 jika melompati status', async () => {
      prisma.pesanan.findFirst.mockResolvedValue({
        ...pesanan,
        status: 'Baru',
      });
      await expect(
        service.ubahStatus(USER, 4, 'Selesai'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('400 jika pesanan sudah selesai', async () => {
      prisma.pesanan.findFirst.mockResolvedValue({
        ...pesanan,
        status: 'Selesai',
      });
      await expect(service.ubahStatus(USER, 4, 'Baru')).rejects.toThrow(
        'Pesanan sudah selesai dan tidak bisa diubah lagi',
      );
    });

    it('404 jika pesanan milik warung lain', async () => {
      prisma.pesanan.findFirst.mockResolvedValue(null);
      await expect(
        service.ubahStatus(USER, 4, 'Diproses'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove (batalkan)', () => {
    it('mengembalikan stok lalu menghapus pesanan berstatus Baru', async () => {
      prisma.pesanan.findFirst.mockResolvedValue({
        id: 4,
        status: 'Baru',
        items: [
          { menuId: 1, jumlah: 2 },
          { menuId: null, jumlah: 1 },
        ],
      });
      prisma.menu.updateMany.mockResolvedValue({ count: 1 });
      prisma.pesanan.delete.mockResolvedValue({});

      await service.remove(USER, 4);

      expect(prisma.menu.updateMany).toHaveBeenCalledTimes(1);
      expect(prisma.menu.updateMany).toHaveBeenCalledWith({
        where: { id: 1, userId: USER },
        data: { stok: { increment: 2 } },
      });
      expect(prisma.pesanan.delete).toHaveBeenCalledWith({ where: { id: 4 } });
    });

    it('400 jika pesanan sudah diproses', async () => {
      prisma.pesanan.findFirst.mockResolvedValue({
        id: 4,
        status: 'Diproses',
        items: [],
      });
      await expect(service.remove(USER, 4)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  it('findAll: pagination + filter aktif + total nilai', async () => {
    prisma.pesanan.count.mockResolvedValue(25);
    prisma.pesanan.aggregate.mockResolvedValue({ _sum: { total: 90000 } });
    prisma.pesanan.findMany.mockResolvedValue([{ id: 1, items: [] }]);

    const hasil = await service.findAll(USER, {
      page: 2,
      limit: 10,
      aktif: true,
      urut: 'terlama',
    });

    expect(prisma.pesanan.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: USER, status: { not: 'Selesai' } },
        orderBy: { createdAt: 'asc' },
        skip: 10,
        take: 10,
      }),
    );
    expect(hasil.meta).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
      totalNilai: 90000,
    });
    expect(hasil.data[0].kode).toBe('ORD-001');
  });

  it('ringkasanStatus: mengisi 0 untuk status yang kosong', async () => {
    prisma.pesanan.groupBy.mockResolvedValue([
      { status: 'Baru', _count: { _all: 2 } },
    ]);
    prisma.pesanan.count.mockResolvedValue(4);
    expect(await service.ringkasanStatus(USER)).toEqual({
      Baru: 2,
      Diproses: 0,
      Siap: 0,
      Selesai: 4,
    });
  });

  it('statistik: pendapatan harian, menu terlaris, dan penjualan 7 hari', async () => {
    prisma.pesanan.groupBy.mockResolvedValue([
      { status: 'Baru', _count: { _all: 1 } },
    ]);
    prisma.pesanan.count.mockResolvedValueOnce(2).mockResolvedValueOnce(3);
    prisma.pesanan.aggregate.mockResolvedValue({
      _sum: { total: 45000 },
      _count: { _all: 2 },
    });
    prisma.pesananItem.groupBy.mockResolvedValue([
      { namaMenu: 'Soto', _sum: { jumlah: 4 } },
    ]);
    prisma.pesanan.findMany.mockResolvedValue([
      { total: 45000, createdAt: new Date('2026-12-13T03:00:00Z') },
      { total: 10000, createdAt: new Date('2026-12-11T20:00:00Z') },
    ]);

    const hasil = await service.statistik(USER, '2026-12-13');

    expect(hasil).toMatchObject({
      pendapatan: 45000,
      jumlahPesanan: 3,
      jumlahSelesai: 2,
      antreanAktif: 1,
      menuTerlaris: [{ namaMenu: 'Soto', terjual: 4 }],
    });
    expect(hasil.penjualan7Hari).toHaveLength(7);
    expect(hasil.penjualan7Hari[0].tanggal).toBe('2026-12-07');
    expect(hasil.penjualan7Hari[5]).toEqual({
      tanggal: '2026-12-12',
      pendapatan: 10000,
      jumlahTransaksi: 1,
    });
    expect(hasil.penjualan7Hari[6].pendapatan).toBe(45000);
  });
});
