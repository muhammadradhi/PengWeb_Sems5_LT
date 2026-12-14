import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import type { JwtPayload } from '../common/types/auth-request';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const SALT_ROUNDS = 10;

export function tanpaPassword(user: User) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...sisa } = user;
  return sisa;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const sudahAda = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });
    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const password = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: { ...dto, password },
    });
    return this.buatRespons(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    const cocok = user
      ? await bcrypt.compare(dto.password, user.password)
      : false;
    if (!user || !cocok) {
      throw new UnauthorizedException('Email atau kata sandi salah');
    }
    return this.buatRespons(user);
  }

  async profil(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Akun tidak ditemukan');
    }
    return tanpaPassword(user);
  }

  private async buatRespons(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: tanpaPassword(user),
    };
  }
}
