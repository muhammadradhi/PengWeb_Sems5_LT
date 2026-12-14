import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { QueryMenuDto } from './dto/query-menu.dto';

export const BATAS_STOK_MENIPIS = 5;

@Injectable()
export class MenuService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: number, dto: CreateMenuDto) {
    const stokAwal = dto.stokAwal ?? dto.stok ?? 0;
    return this.prisma.menu.create({
      data: { ...dto, stokAwal, stok: dto.stok ?? stokAwal, userId },
    });
  }

  // Query lanjutan (where): filter kategori, cari nama, dan stok maksimal.
  findAll(userId: number, query: QueryMenuDto = {}) {
    const where: Prisma.MenuWhereInput = { userId };
    if (query.kategori) where.kategori = query.kategori;
    if (query.cari) where.nama = { contains: query.cari, mode: 'insensitive' };
    if (query.stokMaks !== undefined) where.stok = { lte: query.stokMaks };

    return this.prisma.menu.findMany({ where, orderBy: { id: 'asc' } });
  }

  async findOne(userId: number, id: number) {
    const menu = await this.prisma.menu.findFirst({ where: { id, userId } });
    if (!menu) {
      throw new NotFoundException(`Menu dengan id ${id} tidak ditemukan`);
    }
    return menu;
  }

  async update(userId: number, id: number, dto: UpdateMenuDto) {
    await this.findOne(userId, id);
    return this.prisma.menu.update({ where: { id }, data: dto });
  }

  // Tambah/kurangi stok secara atomik; stok tidak boleh jadi minus.
  async ubahStok(userId: number, id: number, jumlah: number) {
    const hasil = await this.prisma.menu.updateMany({
      where: { id, userId, stok: { gte: -jumlah } },
      data: { stok: { increment: jumlah } },
    });
    if (hasil.count === 0) {
      const menu = await this.findOne(userId, id); // 404 kalau id tidak ada
      throw new BadRequestException(
        `Stok "${menu.nama}" tinggal ${menu.stok}, tidak bisa dikurangi ${-jumlah}`,
      );
    }
    return this.findOne(userId, id);
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);
    return this.prisma.menu.delete({ where: { id } });
  }

  // Query lanjutan (count, groupBy, aggregate): ringkasan untuk dashboard.
  async statistik(userId: number) {
    const [totalMenu, stokHabis, stokMenipis, agregat, perKategori] =
      await Promise.all([
        this.prisma.menu.count({ where: { userId } }),
        this.prisma.menu.count({ where: { userId, stok: 0 } }),
        this.prisma.menu.count({
          where: { userId, stok: { gt: 0, lte: BATAS_STOK_MENIPIS } },
        }),
        this.prisma.menu.aggregate({
          where: { userId },
          _sum: { stok: true },
          _avg: { harga: true },
        }),
        this.prisma.menu.groupBy({
          by: ['kategori'],
          where: { userId },
          _count: { _all: true },
          orderBy: { kategori: 'asc' },
        }),
      ]);

    return {
      totalMenu,
      totalStok: agregat._sum.stok ?? 0,
      rataRataHarga: Math.round(agregat._avg.harga ?? 0),
      stokHabis,
      stokMenipis,
      perKategori: perKategori.map((k) => ({
        kategori: k.kategori,
        jumlah: k._count._all,
      })),
    };
  }
}
