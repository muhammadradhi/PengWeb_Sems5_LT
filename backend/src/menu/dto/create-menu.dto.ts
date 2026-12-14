import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Bersihkan } from '../../common/utils/sanitize';

export const KATEGORI_MENU = [
  'Makanan Utama',
  'Minuman',
  'Camilan',
  'Bahan Baku',
] as const;

export class CreateMenuDto {
  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama: string;

  @IsInt()
  @Min(0)
  harga: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  stok?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  stokAwal?: number;

  @IsIn(KATEGORI_MENU)
  kategori: string;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @MaxLength(500)
  deskripsi?: string;
}
