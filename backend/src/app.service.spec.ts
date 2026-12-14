import { ServiceUnavailableException } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';

describe('AppService', () => {
  const prisma = { $queryRaw: jest.fn() };
  const service = new AppService(prisma as unknown as PrismaService);

  it('health: ok jika database merespons', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    await expect(service.health()).resolves.toMatchObject({ status: 'ok' });
  });

  it('health: 503 jika database mati', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('down'));
    await expect(service.health()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
