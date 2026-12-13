import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RegisterDto } from './register.dto';

describe('RegisterDto', () => {
  it('DTO menormalkan email & menolak password lemah', async () => {
    const dto = plainToInstance(RegisterDto, {
      nama: '<i>Budi</i>',
      email: '  BUDI@Warung.ID ',
      password: 'abcdefgh',
      namaWarung: 'Warung',
      kategoriUsaha: 'warteg',
      alamat: 'Jl. A',
    });
    expect(dto.email).toBe('budi@warung.id');
    expect(dto.nama).toBe('Budi');

    const errors = await validate(dto);
    expect(errors.map((e) => e.property)).toEqual(['password']);
  });

  it('menerima data register yang lengkap', async () => {
    const dto = plainToInstance(RegisterDto, {
      nama: 'Budi',
      email: 'budi@warung.id',
      password: 'Rahasia123',
      namaWarung: 'Warung Budi',
      kategoriUsaha: 'warteg',
      alamat: 'Jl. A',
    });
    expect(await validate(dto)).toHaveLength(0);
  });

  it('menolak kategori usaha yang tidak dikenal', async () => {
    const dto = plainToInstance(RegisterDto, {
      nama: 'Budi',
      email: 'budi@warung.id',
      password: 'Rahasia123',
      namaWarung: 'Warung Budi',
      kategoriUsaha: 'bengkel',
      alamat: 'Jl. A',
    });
    const errors = await validate(dto);
    expect(errors.map((e) => e.property)).toEqual(['kategoriUsaha']);
  });
});
