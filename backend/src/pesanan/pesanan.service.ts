import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Pesanan, PesananItem, Prisma, StatusPesanan } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { hitungMeta } from '../common/dto/pagination-query.dto';
import {
  rentangTanggal,
  tambahHari,
  tanggalWib,
} from '../common/utils/tanggal';
import { CreatePesananDto } from './dto/create-pesanan.dto';
import { QueryPesananDto } from './dto/query-pesanan.dto';

export const STATUS_BERIKUTNYA: Record<StatusPesanan, StatusPesanan | null> = {
  Baru: 'Diproses',
  Diproses: 'Siap',
  Siap: 'Selesai',
  Selesai: null,
};

export const kodePesanan = (id: number) => `ORD-${String(id).padStart(3, '0')}`;

type PesananLengkap = Pesanan & { items: PesananItem[] };
const denganKode = (p: PesananLengkap) => ({ kode: kodePesanan(p.id), ...p });

@Injectable()
export class PesananService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreatePesananDto) {
    const warung = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { isOpen: true },
    });
    if (!warung?.isOpen) {
      throw new ConflictException(
        'Warung sedang tutup, buka warung dulu untuk menerima pesanan',
      );
    }

    const pesanan = await this.prisma.$transaction(async (tx) => {
      const menuIds = [...new Set(dto.items.map((i) => i.menuId))];
      const daftarMenu = await tx.menu.findMany({
        where: { id: { in: menuIds }, userId },
      });
      const menuById = new Map(daftarMenu.map((m) => [m.id, m]));
      const hilang = menuIds.filter((id) => !menuById.has(id));
      if (hilang.length > 0) {
        throw new NotFoundException(
          `Menu dengan id ${hilang.join(', ')} tidak ditemukan`,
        );
      }

      const kebutuhan = new Map<number, number>();
      for (const item of dto.items) {
        kebutuhan.set(
          item.menuId,
          (kebutuhan.get(item.menuId) ?? 0) + item.jumlah,
        );
      }

      for (const [menuId, jumlah] of kebutuhan) {
        const hasil = await tx.menu.updateMany({
          where: { id: menuId, userId, stok: { gte: jumlah } },
          data: { stok: { decrement: jumlah } },
        });
        if (hasil.count === 0) {
          const menu = menuById.get(menuId)!;
          throw new BadRequestException(
            `Stok "${menu.nama}" tidak cukup (tersisa ${menu.stok}, diminta ${jumlah})`,
          );
        }
      }

      const items = dto.items.map((item) => {
        const menu = menuById.get(item.menuId)!;
        return {
          menuId: menu.id,
          namaMenu: menu.nama,
          harga: menu.harga,
          jumlah: item.jumlah,
          keterangan: item.keterangan || null,
        };
      });
      const total = items.reduce((sum, i) => sum + i.harga * i.jumlah, 0);

      return tx.pesanan.create({
        data: {
          namaPelanggan: dto.namaPelanggan,
          metodePembayaran: dto.metodePembayaran,
          catatan: dto.catatan || null,
          total,
          userId,
          items: { create: items },
        },
        include: { items: true },
      });
    });

    return denganKode(pesanan);
  }

  async findAll(userId: number, query: QueryPesananDto) {
    const { page, limit } = query;
    const where: Prisma.PesananWhereInput = { userId };
    if (query.status) where.status = query.status;
    if (query.aktif) where.status = { not: 'Selesai' };
    if (query.dari || query.sampai) {
      const dari = query.dari ?? query.sampai!;
      where.createdAt = rentangTanggal(dari, query.sampai ?? dari);
    }
    if (query.cari) {
      where.namaPelanggan = { contains: query.cari, mode: 'insensitive' };
    }

    const [total, agregat, data] = await Promise.all([
      this.prisma.pesanan.count({ where }),
      this.prisma.pesanan.aggregate({ where, _sum: { total: true } }),
      this.prisma.pesanan.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: query.urut === 'terlama' ? 'asc' : 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data: data.map(denganKode),
      meta: {
        ...hitungMeta(page, limit, total),
        totalNilai: agregat._sum.total ?? 0,
      },
    };
  }

  async findOne(userId: number, id: number) {
    const pesanan = await this.prisma.pesanan.findFirst({
      where: { id, userId },
      include: { items: true },
    });
    if (!pesanan) {
      throw new NotFoundException(`Pesanan dengan id ${id} tidak ditemukan`);
    }
    return denganKode(pesanan);
  }

  async ubahStatus(userId: number, id: number, status: StatusPesanan) {
    const pesanan = await this.findOne(userId, id);
    const berikutnya = STATUS_BERIKUTNYA[pesanan.status];
    if (status !== berikutnya) {
      throw new BadRequestException(
        berikutnya
          ? `Status "${pesanan.status}" hanya bisa diubah menjadi "${berikutnya}"`
          : 'Pesanan sudah selesai dan tidak bisa diubah lagi',
      );
    }

    const diperbarui = await this.prisma.pesanan.update({
      where: { id },
      data: {
        status,
        waktuSelesai: status === 'Selesai' ? new Date() : undefined,
      },
      include: { items: true },
    });
    return denganKode(diperbarui);
  }

  async remove(userId: number, id: number) {
    const pesanan = await this.findOne(userId, id);
    if (pesanan.status !== 'Baru') {
      throw new BadRequestException(
        'Hanya pesanan berstatus "Baru" yang bisa dibatalkan',
      );
    }

    await this.prisma.$transaction([
      ...pesanan.items
        .filter((item) => item.menuId !== null)
        .map((item) =>
          this.prisma.menu.updateMany({
            where: { id: item.menuId!, userId },
            data: { stok: { increment: item.jumlah } },
          }),
        ),
      this.prisma.pesanan.delete({ where: { id } }),
    ]);
    return pesanan;
  }

  async ringkasanStatus(userId: number) {
    const [aktif, selesaiHariIni] = await Promise.all([
      this.prisma.pesanan.groupBy({
        by: ['status'],
        where: { userId, status: { not: 'Selesai' } },
        _count: { _all: true },
      }),
      this.prisma.pesanan.count({
        where: {
          userId,
          status: 'Selesai',
          createdAt: rentangTanggal(tanggalWib()),
        },
      }),
    ]);

    const hasil: Record<StatusPesanan, number> = {
      Baru: 0,
      Diproses: 0,
      Siap: 0,
      Selesai: selesaiHariIni,
    };
    for (const baris of aktif) hasil[baris.status] = baris._count._all;
    return hasil;
  }

  async statistik(userId: number, tanggal: string = tanggalWib()) {
    const hariIni = rentangTanggal(tanggal);
    const tujuhHari = rentangTanggal(tambahHari(tanggal, -6), tanggal);

    const [perStatus, jumlahPesanan, selesai, terlaris, penjualanMingguan] =
      await Promise.all([
        this.ringkasanStatus(userId),
        this.prisma.pesanan.count({ where: { userId, createdAt: hariIni } }),
        this.prisma.pesanan.aggregate({
          where: { userId, status: 'Selesai', createdAt: hariIni },
          _sum: { total: true },
          _count: { _all: true },
        }),
        this.prisma.pesananItem.groupBy({
          by: ['namaMenu'],
          where: { pesanan: { userId, createdAt: tujuhHari } },
          _sum: { jumlah: true },
          orderBy: { _sum: { jumlah: 'desc' } },
          take: 5,
        }),
        this.prisma.pesanan.findMany({
          where: { userId, status: 'Selesai', createdAt: tujuhHari },
          select: { total: true, createdAt: true },
        }),
      ]);

    const perHari = new Map<
      string,
      { pendapatan: number; jumlahTransaksi: number }
    >();
    for (let i = 6; i >= 0; i--) {
      perHari.set(tambahHari(tanggal, -i), {
        pendapatan: 0,
        jumlahTransaksi: 0,
      });
    }
    for (const p of penjualanMingguan) {
      const hari = perHari.get(tanggalWib(p.createdAt));
      if (hari) {
        hari.pendapatan += p.total;
        hari.jumlahTransaksi += 1;
      }
    }

    return {
      tanggal,
      pendapatan: selesai._sum.total ?? 0,
      jumlahPesanan,
      jumlahSelesai: selesai._count._all,
      antreanAktif: perStatus.Baru + perStatus.Diproses + perStatus.Siap,
      perStatus,
      menuTerlaris: terlaris.map((m) => ({
        namaMenu: m.namaMenu,
        terjual: m._sum.jumlah ?? 0,
      })),
      penjualan7Hari: [...perHari].map(([tgl, nilai]) => ({
        tanggal: tgl,
        ...nilai,
      })),
    };
  }
}
