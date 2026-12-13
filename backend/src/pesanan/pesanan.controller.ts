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
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/auth-request';
import { PesananService } from './pesanan.service';
import { CreatePesananDto } from './dto/create-pesanan.dto';
import { UbahStatusDto } from './dto/ubah-status.dto';
import { QueryPesananDto, QueryStatistikDto } from './dto/query-pesanan.dto';
import {
  DaftarPesananEntity,
  PesananEntity,
  RingkasanStatusEntity,
  StatistikPesananEntity,
} from './entities/pesanan.entity';

@ApiTags('Pesanan')
@ApiBearerAuth()
@Controller('pesanan')
export class PesananController {
  constructor(private readonly pesananService: PesananService) {}

  @Post()
  @ApiOperation({ summary: 'Buat pesanan baru (stok menu otomatis berkurang)' })
  @ApiBadRequestResponse({
    description: 'Input tidak valid / stok tidak cukup',
  })
  @ApiNotFoundResponse({ description: 'Menu tidak ditemukan' })
  @ApiConflictResponse({ description: 'Warung sedang tutup' })
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreatePesananDto,
  ): Promise<PesananEntity> {
    return this.pesananService.create(user.sub, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Daftar pesanan + pagination (filter status, tanggal, nama)',
  })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query() query: QueryPesananDto,
  ): Promise<DaftarPesananEntity> {
    return this.pesananService.findAll(user.sub, query);
  }

  @Get('ringkasan-status')
  @ApiOperation({ summary: 'Jumlah pesanan per status (untuk tab)' })
  ringkasanStatus(
    @CurrentUser() user: JwtPayload,
  ): Promise<RingkasanStatusEntity> {
    return this.pesananService.ringkasanStatus(user.sub);
  }

  @Get('statistik')
  @ApiOperation({ summary: 'Statistik penjualan harian & 7 hari terakhir' })
  statistik(
    @CurrentUser() user: JwtPayload,
    @Query() query: QueryStatistikDto,
  ): Promise<StatistikPesananEntity> {
    return this.pesananService.statistik(user.sub, query.tanggal);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail pesanan' })
  @ApiNotFoundResponse({ description: 'Pesanan tidak ditemukan' })
  findOne(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PesananEntity> {
    return this.pesananService.findOne(user.sub, id);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Majukan status pesanan (Baru→Diproses→Siap→Selesai)',
  })
  @ApiBadRequestResponse({ description: 'Perpindahan status tidak valid' })
  ubahStatus(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UbahStatusDto,
  ): Promise<PesananEntity> {
    return this.pesananService.ubahStatus(user.sub, id, dto.status);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Batalkan pesanan berstatus Baru (stok dikembalikan)',
  })
  @ApiBadRequestResponse({ description: 'Pesanan sudah diproses' })
  remove(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PesananEntity> {
    return this.pesananService.remove(user.sub, id);
  }
}
