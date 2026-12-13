import { ArgumentsHost, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AllExceptionsFilter } from './all-exceptions.filter';

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();
  const json = jest.fn();
  const status = jest.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
      getRequest: () => ({ url: '/menu/9', method: 'GET' }),
    }),
  } as unknown as ArgumentsHost;

  beforeEach(() => jest.clearAllMocks());

  it('HttpException dikirim dengan format seragam', () => {
    filter.catch(new NotFoundException('Menu tidak ditemukan'), host);
    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        error: 'Not Found',
        message: 'Menu tidak ditemukan',
        path: '/menu/9',
      }),
    );
  });

  it('error Prisma P2002 (unique) menjadi 409', () => {
    const err = new Prisma.PrismaClientKnownRequestError('Unique', {
      code: 'P2002',
      clientVersion: 'x',
    });
    filter.catch(err, host);
    expect(status).toHaveBeenCalledWith(409);
  });

  it('error Prisma P2025 (record tidak ada) menjadi 404', () => {
    const err = new Prisma.PrismaClientKnownRequestError('Missing', {
      code: 'P2025',
      clientVersion: 'x',
    });
    filter.catch(err, host);
    expect(status).toHaveBeenCalledWith(404);
  });

  it('error tak terduga menjadi 500 tanpa membocorkan detail', () => {
    jest.spyOn(filter['logger'], 'error').mockImplementation(() => undefined);
    filter.catch(new Error('password database = rahasia'), host);
    expect(status).toHaveBeenCalledWith(500);
    expect(json.mock.calls[0][0].message).toBe('Terjadi kesalahan pada server');
  });
});
