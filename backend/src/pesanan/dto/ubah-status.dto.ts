import { IsEnum } from 'class-validator';
import { StatusPesanan } from '@prisma/client';

export class UbahStatusDto {
  @IsEnum(StatusPesanan)
  status: StatusPesanan;
}
