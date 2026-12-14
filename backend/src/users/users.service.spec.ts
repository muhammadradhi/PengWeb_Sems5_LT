import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const prisma = {
    user: { count: jest.fn(), findMany: jest.fn(), update: jest.fn() },
  };
  const service = new UsersService(prisma as unknown as PrismaService);

  it('findAll: tidak pernah mengambil kolom password', async () => {
    prisma.user.count.mockResolvedValue(1);
    prisma.user.findMany.mockResolvedValue([{ id: 1 }]);
    const hasil = await service.findAll({ page: 1, limit: 10 });
    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ omit: { password: true }, skip: 0, take: 10 }),
    );
    expect(hasil.meta.total).toBe(1);
  });

  it('updateProfil: membuang password dari respons', async () => {
    prisma.user.update.mockResolvedValue({
      id: 1,
      isOpen: false,
      password: 'hash',
    });
    const hasil = await service.updateProfil(1, { isOpen: false });
    expect(hasil).toEqual({ id: 1, isOpen: false });
  });
});
