import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Bersihkan } from '../../common/utils/sanitize';
import { KATEGORI_MENU } from './create-menu.dto';

// Query string untuk GET /menu, contoh: /menu?kategori=Minuman&cari=es
export class QueryMenuDto {
  @IsOptional()
  @IsIn(KATEGORI_MENU)
  kategori?: string;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @MaxLength(100)
  cari?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stokMaks?: number;
}
