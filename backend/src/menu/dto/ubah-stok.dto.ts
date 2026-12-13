import { IsInt, NotEquals } from 'class-validator';

export class UbahStokDto {
  @IsInt()
  @NotEquals(0)
  jumlah: number;
}
