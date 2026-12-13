import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Bersihkan, NormalisasiEmail } from '../../common/utils/sanitize';

export const KATEGORI_USAHA = [
  'warteg',
  'coffee-shop',
  'makanan',
  'minuman',
  'jajanan',
] as const;

export class RegisterDto {
  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama: string;

  @NormalisasiEmail()
  @IsEmail({}, { message: 'email tidak valid' })
  @MaxLength(120)
  email: string;

  @IsString()
  @MinLength(8, { message: 'kata sandi minimal 8 karakter' })
  @MaxLength(72)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)/, {
    message: 'kata sandi harus mengandung huruf dan angka',
  })
  password: string;

  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  namaWarung: string;

  @IsIn(KATEGORI_USAHA)
  kategoriUsaha: string;

  @Bersihkan()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  alamat: string;
}
