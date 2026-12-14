import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/auth-request';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { UserEntity } from '../auth/entities/user.entity';
import { UsersService } from './users.service';
import { UpdateProfilDto } from './dto/update-profil.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles(Role.ADMIN)
  @Get()
  @ApiOperation({ summary: '[ADMIN] Daftar semua akun warung' })
  @ApiForbiddenResponse({ description: 'Hanya untuk role ADMIN' })
  findAll(@Query() query: PaginationQueryDto) {
    return this.usersService.findAll(query);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Ubah profil warung / status buka-tutup' })
  updateProfil(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateProfilDto,
  ): Promise<UserEntity> {
    return this.usersService.updateProfil(user.sub, dto);
  }
}
