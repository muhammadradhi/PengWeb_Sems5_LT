export class MenuEntity {
  id: number;
  nama: string;
  harga: number;
  stok: number;
  stokAwal: number;
  kategori: string;
  deskripsi: string | null;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

export class JumlahPerKategori {
  kategori: string;
  jumlah: number;
}

export class StatistikMenuEntity {
  totalMenu: number;
  totalStok: number;
  rataRataHarga: number;
  stokHabis: number;
  stokMenipis: number;
  perKategori: JumlahPerKategori[];
}
