import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { MetodePembayaran } from '@prisma/client';
import { Bersihkan } from '../../common/utils/sanitize';

export class ItemPesananDto {
  @IsInt()
  @Min(1)
  menuId: number;

  @IsInt()
  @Min(1)
  @Max(100)
  jumlah: number;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @MaxLength(200)
  keterangan?: string;
}

export class CreatePesananDto {
  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  namaPelanggan: string;

  @IsEnum(MetodePembayaran)
  metodePembayaran: MetodePembayaran;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @MaxLength(300)
  catatan?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'pesanan minimal berisi 1 menu' })
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ItemPesananDto)
  items: ItemPesananDto[];
}
