import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { tanpaPassword } from '../auth/auth.service';
import {
  hitungMeta,
  PaginationQueryDto,
} from '../common/dto/pagination-query.dto';
import { UpdateProfilDto } from './dto/update-profil.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page, limit }: PaginationQueryDto) {
    const [total, users] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.findMany({
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
        omit: { password: true },
        include: { _count: { select: { menu: true, pesanan: true } } },
      }),
    ]);
    return { data: users, meta: hitungMeta(page, limit, total) };
  }

  async updateProfil(userId: number, dto: UpdateProfilDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: dto,
    });
    return tanpaPassword(user);
  }
}
