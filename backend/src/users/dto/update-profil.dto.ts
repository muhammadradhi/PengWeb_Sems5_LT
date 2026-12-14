import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Bersihkan } from '../../common/utils/sanitize';
import { KATEGORI_USAHA } from '../../auth/dto/register.dto';

export class UpdateProfilDto {
  @IsOptional()
  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama?: string;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  namaWarung?: string;

  @IsOptional()
  @IsIn(KATEGORI_USAHA)
  kategoriUsaha?: string;

  @IsOptional()
  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  alamat?: string;

  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;
}
