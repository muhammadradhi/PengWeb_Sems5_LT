import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { NormalisasiEmail } from '../../common/utils/sanitize';

export class LoginDto {
  @NormalisasiEmail()
  @IsEmail({}, { message: 'email tidak valid' })
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
