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
import { KATEGORI_MENU } from '../../menu/dto/create-menu.dto';

export class DeskripsiMenuDto {
  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama: string;

  @IsIn(KATEGORI_MENU)
  kategori: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  harga?: number;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @MaxLength(200)
  catatan?: string;
}

export class DeskripsiMenuResponse {
  deskripsi: string;
}

export class InsightResponse {
  insight: string;
  dibuatPada: string;
  dariCache: boolean;
}
