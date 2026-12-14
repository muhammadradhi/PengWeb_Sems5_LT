import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MenuService } from './menu.service';

describe('MenuService', () => {
  const prisma = {
    menu: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      aggregate: jest.fn(),
      groupBy: jest.fn(),
    },
  };
  let service: MenuService;
  const USER = 7;
  const menu = { id: 1, nama: 'Soto', stok: 2, userId: USER };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new MenuService(prisma as unknown as PrismaService);
  });

  it('create: stok mengikuti stokAwal dan menu dimiliki user yang login', async () => {
    await service.create(USER, {
      nama: 'Soto',
      harga: 15000,
      stokAwal: 10,
      kategori: 'Makanan Utama',
    });
    expect(prisma.menu.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ stok: 10, stokAwal: 10, userId: USER }),
    });
  });

  it('findAll: selalu memfilter userId dan menerapkan filter query', async () => {
    prisma.menu.findMany.mockResolvedValue([]);
    await service.findAll(USER, {
      kategori: 'Minuman',
      cari: 'es',
      stokMaks: 5,
    });
    expect(prisma.menu.findMany).toHaveBeenCalledWith({
      where: {
        userId: USER,
        kategori: 'Minuman',
        nama: { contains: 'es', mode: 'insensitive' },
        stok: { lte: 5 },
      },
      orderBy: { id: 'asc' },
    });
  });

  it('findOne: 404 jika menu bukan milik user / tidak ada', async () => {
    prisma.menu.findFirst.mockResolvedValue(null);
    await expect(service.findOne(USER, 99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.menu.findFirst).toHaveBeenCalledWith({
      where: { id: 99, userId: USER },
    });
  });

  it('update: mengecek kepemilikan sebelum mengubah', async () => {
    prisma.menu.findFirst.mockResolvedValue(menu);
    prisma.menu.update.mockResolvedValue({ ...menu, harga: 1 });
    await service.update(USER, 1, { harga: 1 });
    expect(prisma.menu.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { harga: 1 },
    });
  });

  describe('ubahStok', () => {
    it('mengurangi stok jika cukup', async () => {
      prisma.menu.updateMany.mockResolvedValue({ count: 1 });
      prisma.menu.findFirst.mockResolvedValue({ ...menu, stok: 1 });
      const hasil = await service.ubahStok(USER, 1, -1);
      expect(hasil.stok).toBe(1);
      expect(prisma.menu.updateMany).toHaveBeenCalledWith({
        where: { id: 1, userId: USER, stok: { gte: 1 } },
        data: { stok: { increment: -1 } },
      });
    });

    it('400 jika stok tidak cukup', async () => {
      prisma.menu.updateMany.mockResolvedValue({ count: 0 });
      prisma.menu.findFirst.mockResolvedValue(menu);
      await expect(service.ubahStok(USER, 1, -5)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('404 jika menu tidak ada', async () => {
      prisma.menu.updateMany.mockResolvedValue({ count: 0 });
      prisma.menu.findFirst.mockResolvedValue(null);
      await expect(service.ubahStok(USER, 1, -5)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  it('remove: 404 jika menu tidak ditemukan', async () => {
    prisma.menu.findFirst.mockResolvedValue(null);
    await expect(service.remove(USER, 3)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.menu.delete).not.toHaveBeenCalled();
  });

  it('statistik: menyusun hasil count/aggregate/groupBy', async () => {
    prisma.menu.count
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(2);
    prisma.menu.aggregate.mockResolvedValue({
      _sum: { stok: 30 },
      _avg: { harga: 12500.4 },
    });
    prisma.menu.groupBy.mockResolvedValue([
      { kategori: 'Minuman', _count: { _all: 3 } },
    ]);

    expect(await service.statistik(USER)).toEqual({
      totalMenu: 4,
      totalStok: 30,
      rataRataHarga: 12500,
      stokHabis: 1,
      stokMenipis: 2,
      perKategori: [{ kategori: 'Minuman', jumlah: 3 }],
    });
  });
});
