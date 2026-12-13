import { Test } from '@nestjs/testing';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';

describe('MenuController', () => {
  let controller: MenuController;
  const service = {
    findAll: jest.fn().mockResolvedValue([]),
    remove: jest.fn().mockResolvedValue({ id: 1 }),
  };
  const user = { sub: 5, email: 'a@b.c', role: 'OWNER' as const };

  beforeEach(async () => {
    const modul = await Test.createTestingModule({
      controllers: [MenuController],
      providers: [{ provide: MenuService, useValue: service }],
    }).compile();
    controller = modul.get(MenuController);
  });

  it('meneruskan id user dari token ke service', async () => {
    await controller.findAll(user, { cari: 'soto' });
    expect(service.findAll).toHaveBeenCalledWith(5, { cari: 'soto' });

    await controller.remove(user, 1);
    expect(service.remove).toHaveBeenCalledWith(5, 1);
  });
});
