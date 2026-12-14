import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  const appService = {
    info: jest.fn().mockReturnValue({ nama: 'Warung UMKM API' }),
    health: jest.fn().mockResolvedValue({ status: 'ok' }),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: appService }],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('GET / mengembalikan info API', () => {
    expect(appController.info()).toEqual({ nama: 'Warung UMKM API' });
  });

  it('GET /health meneruskan hasil pengecekan database', async () => {
    await expect(appController.health()).resolves.toEqual({ status: 'ok' });
  });
});
