import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/auth-request';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { UbahStokDto } from './dto/ubah-stok.dto';
import { QueryMenuDto } from './dto/query-menu.dto';
import { MenuEntity, StatistikMenuEntity } from './entities/menu.entity';

@ApiTags('Menu')
@ApiBearerAuth()
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Post()
  @ApiOperation({ summary: 'Tambah menu' })
  @ApiBadRequestResponse({ description: 'Input tidak valid' })
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateMenuDto,
  ): Promise<MenuEntity> {
    return this.menuService.create(user.sub, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Daftar menu (bisa difilter kategori/nama/stok)' })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query() query: QueryMenuDto,
  ): Promise<MenuEntity[]> {
    return this.menuService.findAll(user.sub, query);
  }

  // Harus di atas ':id' supaya "statistik" tidak dianggap sebagai id.
  @Get('statistik')
  @ApiOperation({
    summary: 'Ringkasan stok & menu (count, groupBy, aggregate)',
  })
  statistik(@CurrentUser() user: JwtPayload): Promise<StatistikMenuEntity> {
    return this.menuService.statistik(user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail satu menu' })
  @ApiNotFoundResponse({ description: 'Menu tidak ditemukan' })
  findOne(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MenuEntity> {
    return this.menuService.findOne(user.sub, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Ubah data menu' })
  @ApiNotFoundResponse({ description: 'Menu tidak ditemukan' })
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMenuDto,
  ): Promise<MenuEntity> {
    return this.menuService.update(user.sub, id, dto);
  }

  @Patch(':id/stok')
  @ApiOperation({ summary: 'Tambah/kurangi stok (stok tidak bisa minus)' })
  @ApiBadRequestResponse({ description: 'Stok tidak cukup' })
  ubahStok(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UbahStokDto,
  ): Promise<MenuEntity> {
    return this.menuService.ubahStok(user.sub, id, dto.jumlah);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus menu' })
  @ApiNotFoundResponse({ description: 'Menu tidak ditemukan' })
  remove(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MenuEntity> {
    return this.menuService.remove(user.sub, id);
  }
}
