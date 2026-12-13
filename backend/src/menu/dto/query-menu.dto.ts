import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { KATEGORI_MENU } from './create-menu.dto';

export class QueryMenuDto {
  @IsOptional()
  @IsIn(KATEGORI_MENU)
  kategori?: string;

  @IsOptional()
  @IsString()
  cari?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stokMaks?: number;
}
