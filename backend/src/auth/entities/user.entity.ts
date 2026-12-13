import { Role } from '@prisma/client';

export class UserEntity {
  id: number;
  nama: string;
  email: string;
  role: Role;
  namaWarung: string;
  kategoriUsaha: string;
  alamat: string;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class AuthResponseEntity {
  accessToken: string;
  user: UserEntity;
}
