import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/auth-request';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseEntity, UserEntity } from './entities/user.entity';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('register')
  @ApiOperation({ summary: 'Daftar akun owner + warung baru' })
  @ApiConflictResponse({ description: 'Email sudah terdaftar' })
  register(@Body() dto: RegisterDto): Promise<AuthResponseEntity> {
    return this.authService.register(dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login dan dapatkan token JWT' })
  @ApiUnauthorizedResponse({ description: 'Email atau kata sandi salah' })
  @ApiTooManyRequestsResponse({ description: 'Terlalu banyak percobaan login' })
  login(@Body() dto: LoginDto): Promise<AuthResponseEntity> {
    return this.authService.login(dto);
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Profil user yang sedang login' })
  @ApiUnauthorizedResponse({ description: 'Token tidak ada / tidak valid' })
  me(@CurrentUser() user: JwtPayload): Promise<UserEntity> {
    return this.authService.profil(user.sub);
  }
}
