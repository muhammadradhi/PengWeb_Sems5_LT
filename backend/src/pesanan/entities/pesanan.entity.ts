import { MetodePembayaran, StatusPesanan } from '@prisma/client';

export class PesananItemEntity {
  id: number;
  pesananId: number;
  menuId: number | null;
  namaMenu: string;
  harga: number;
  jumlah: number;
  keterangan: string | null;
}

export class PesananEntity {
  id: number;
  kode: string;
  namaPelanggan: string;
  metodePembayaran: MetodePembayaran;
  status: StatusPesanan;
  catatan: string | null;
  total: number;
  userId: number;
  waktuSelesai: Date | null;
  createdAt: Date;
  updatedAt: Date;
  items: PesananItemEntity[];
}

export class MetaPesanan {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  totalNilai: number;
}

export class DaftarPesananEntity {
  data: PesananEntity[];
  meta: MetaPesanan;
}

export class RingkasanStatusEntity {
  Baru: number;
  Diproses: number;
  Siap: number;
  Selesai: number;
}

export class MenuTerlarisEntity {
  namaMenu: string;
  terjual: number;
}

export class PenjualanHarianEntity {
  tanggal: string;
  pendapatan: number;
  jumlahTransaksi: number;
}

export class StatistikPesananEntity {
  tanggal: string;
  pendapatan: number;
  jumlahPesanan: number;
  jumlahSelesai: number;
  antreanAktif: number;
  perStatus: RingkasanStatusEntity;
  menuTerlaris: MenuTerlarisEntity[];
  penjualan7Hari: PenjualanHarianEntity[];
}
