import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { StatusPesanan } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Bersihkan } from '../../common/utils/sanitize';

const FORMAT_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

export class QueryPesananDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(StatusPesanan)
  status?: StatusPesanan;

  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  aktif?: boolean;

  @IsOptional()
  @Matches(FORMAT_TANGGAL, { message: 'dari harus berformat YYYY-MM-DD' })
  @IsDateString({ strict: true })
  dari?: string;

  @IsOptional()
  @Matches(FORMAT_TANGGAL, { message: 'sampai harus berformat YYYY-MM-DD' })
  @IsDateString({ strict: true })
  sampai?: string;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @MaxLength(100)
  cari?: string;

  @IsOptional()
  @IsIn(['terbaru', 'terlama'])
  urut?: 'terbaru' | 'terlama';
}

export class QueryStatistikDto {
  @IsOptional()
  @Matches(FORMAT_TANGGAL, { message: 'tanggal harus berformat YYYY-MM-DD' })
  @IsDateString({ strict: true })
  tanggal?: string;
}
