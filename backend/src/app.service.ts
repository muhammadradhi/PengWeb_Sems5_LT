import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  info() {
    return {
      nama: 'Warung UMKM API',
      versi: '2.0.0',
      dokumentasi: '/docs',
    };
  }

  async health() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException('Database tidak dapat dihubungi');
    }
    return {
      status: 'ok',
      database: 'ok',
      uptimeDetik: Math.round(process.uptime()),
    };
  }
}
