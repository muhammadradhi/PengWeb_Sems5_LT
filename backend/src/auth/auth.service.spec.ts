import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';

describe('AuthService', () => {
  const prisma = {
    user: { findUnique: jest.fn(), create: jest.fn() },
  };
  const jwt = { signAsync: jest.fn().mockResolvedValue('token-palsu') };
  let service: AuthService;

  const dto: RegisterDto = {
    nama: 'Budi',
    email: 'budi@warung.id',
    password: 'rahasia123',
    namaWarung: 'Warung Budi',
    kategoriUsaha: 'warteg',
    alamat: 'Jl. Mawar 1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      prisma as unknown as PrismaService,
      jwt as unknown as JwtService,
    );
  });

  describe('register', () => {
    it('menyimpan password dalam bentuk hash dan mengembalikan token', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: 1, role: 'OWNER', ...data }),
      );

      const hasil = await service.register(dto);

      const dataDisimpan = prisma.user.create.mock.calls[0][0].data;
      expect(dataDisimpan.password).not.toBe(dto.password);
      expect(await bcrypt.compare(dto.password, dataDisimpan.password)).toBe(
        true,
      );
      expect(hasil.accessToken).toBe('token-palsu');
      expect(hasil.user).not.toHaveProperty('password');
      expect(jwt.signAsync).toHaveBeenCalledWith({
        sub: 1,
        email: dto.email,
        role: 'OWNER',
      });
    });

    it('menolak email yang sudah terdaftar (409)', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 9 });
      await expect(service.register(dto)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('berhasil dengan password yang benar', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 2,
        email: dto.email,
        role: 'OWNER',
        password: await bcrypt.hash('rahasia123', 4),
      });
      const hasil = await service.login({
        email: dto.email,
        password: 'rahasia123',
      });
      expect(hasil.accessToken).toBe('token-palsu');
      expect(hasil.user).not.toHaveProperty('password');
    });

    it('menolak password yang salah (401)', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 2,
        password: await bcrypt.hash('rahasia123', 4),
      });
      await expect(
        service.login({ email: dto.email, password: 'salah1234' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('menolak email yang tidak terdaftar (401)', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(
        service.login({ email: 'x@y.z', password: 'apa saja1' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  it('profil: 404 jika akun sudah tidak ada', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.profil(1)).rejects.toBeInstanceOf(NotFoundException);
  });
});
