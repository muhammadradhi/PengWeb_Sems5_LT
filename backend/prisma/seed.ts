import { MetodePembayaran, PrismaClient, StatusPesanan } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const menuAwal = [
  {
    nama: 'Ayam Goreng Serundeng',
    harga: 15000,
    stok: 6,
    stokAwal: 10,
    kategori: 'Makanan Utama',
    deskripsi: 'Ayam kampung empuk dengan bumbu rempah kelapa gurih.',
  },
  {
    nama: 'Mie Goreng Spesial Telur',
    harga: 12000,
    stok: 0,
    stokAwal: 10,
    kategori: 'Makanan Utama',
    deskripsi: 'Mie goreng bumbu kecap dengan telur mata sapi dan sayur.',
  },
  {
    nama: 'Nasi Goreng Spesial',
    harga: 18000,
    stok: 20,
    stokAwal: 25,
    kategori: 'Makanan Utama',
    deskripsi: 'Nasi goreng telur, ayam suwir, dan kerupuk.',
  },
  {
    nama: 'Paket Nasi Ayam Geprek',
    harga: 22000,
    stok: 14,
    stokAwal: 20,
    kategori: 'Makanan Utama',
    deskripsi: 'Ayam geprek sambal bawang dengan nasi hangat dan lalapan.',
  },
  {
    nama: 'Es Teh Manis Segar',
    harga: 5000,
    stok: 15,
    stokAwal: 20,
    kategori: 'Minuman',
    deskripsi: 'Teh seduh wangi melati dengan gula asli dan es batu melimpah.',
  },
  {
    nama: 'Kopi Susu Gula Aren',
    harga: 10000,
    stok: 2,
    stokAwal: 15,
    kategori: 'Minuman',
    deskripsi: 'Espresso robusta dengan susu dan gula aren murni.',
  },
  {
    nama: 'Es Jeruk Segar',
    harga: 8000,
    stok: 18,
    stokAwal: 20,
    kategori: 'Minuman',
    deskripsi: 'Jeruk peras segar dengan sedikit gula.',
  },
  {
    nama: 'Pisang Goreng',
    harga: 7000,
    stok: 4,
    stokAwal: 15,
    kategori: 'Camilan',
    deskripsi: 'Pisang kepok goreng tepung renyah.',
  },
];

type BarisItem = [number, number, string?];

interface ContohPesanan {
  namaPelanggan: string;
  metodePembayaran: MetodePembayaran;
  status: StatusPesanan;
  catatan?: string;
  hariLalu: number;
  menitLalu: number;
  items: BarisItem[];
}

const pesananAwal: ContohPesanan[] = [
  {
    namaPelanggan: 'Budi',
    metodePembayaran: 'QRIS',
    status: 'Baru',
    catatan: 'Kopinya jangan terlalu manis ya.',
    hariLalu: 0,
    menitLalu: 5,
    items: [
      [5, 2, 'Normal sugar, es dingin'],
      [7, 1],
    ],
  },
  {
    namaPelanggan: 'Siti Rahma',
    metodePembayaran: 'Tunai',
    status: 'Baru',
    hariLalu: 0,
    menitLalu: 12,
    items: [
      [2, 1],
      [4, 1],
    ],
  },
  {
    namaPelanggan: 'Rizky Ananda',
    metodePembayaran: 'Tunai',
    status: 'Diproses',
    catatan: 'Sambal dipisah',
    hariLalu: 0,
    menitLalu: 25,
    items: [[0, 2, 'Bagian dada']],
  },
  {
    namaPelanggan: 'Dimas Prasetyo',
    metodePembayaran: 'QRIS',
    status: 'Siap',
    hariLalu: 0,
    menitLalu: 40,
    items: [
      [5, 1, 'Less sugar'],
      [3, 1, 'Level 3'],
    ],
  },
  {
    namaPelanggan: 'Anita Wijaya',
    metodePembayaran: 'QRIS',
    status: 'Selesai',
    hariLalu: 0,
    menitLalu: 90,
    items: [
      [3, 1, 'Level 3, sambal bawang'],
      [4, 1],
    ],
  },
  {
    namaPelanggan: 'Pak Hadi',
    metodePembayaran: 'Tunai',
    status: 'Selesai',
    hariLalu: 0,
    menitLalu: 120,
    items: [
      [3, 3],
      [6, 1],
    ],
  },
  {
    namaPelanggan: 'Bu Tari',
    metodePembayaran: 'Tunai',
    status: 'Selesai',
    hariLalu: 1,
    menitLalu: 60,
    items: [
      [2, 2],
      [6, 2],
    ],
  },
  {
    namaPelanggan: 'Joko',
    metodePembayaran: 'QRIS',
    status: 'Selesai',
    hariLalu: 1,
    menitLalu: 200,
    items: [
      [0, 1],
      [4, 2],
    ],
  },
  {
    namaPelanggan: 'Maya',
    metodePembayaran: 'QRIS',
    status: 'Selesai',
    hariLalu: 2,
    menitLalu: 100,
    items: [
      [5, 3],
      [7, 2],
    ],
  },
  {
    namaPelanggan: 'Andi',
    metodePembayaran: 'Tunai',
    status: 'Selesai',
    hariLalu: 3,
    menitLalu: 30,
    items: [
      [3, 2],
      [4, 2],
    ],
  },
  {
    namaPelanggan: 'Rina',
    metodePembayaran: 'QRIS',
    status: 'Selesai',
    hariLalu: 5,
    menitLalu: 45,
    items: [
      [1, 2],
      [6, 1],
    ],
  },
];

async function main() {
  await prisma.pesananItem.deleteMany();
  await prisma.pesanan.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      nama: 'Admin Aplikasi',
      email: 'admin@warung.id',
      password: await bcrypt.hash('Admin12345', 10),
      role: 'ADMIN',
      namaWarung: 'Admin Warung UMKM',
      kategoriUsaha: 'makanan',
      alamat: '-',
    },
  });

  const owner = await prisma.user.create({
    data: {
      nama: 'Ibu Dhiesna',
      email: 'owner@warung.id',
      password: await bcrypt.hash('Owner12345', 10),
      namaWarung: 'Warung Ibu Dhiesna',
      kategoriUsaha: 'warteg',
      alamat: 'Jl. Melati No. 12, Menteng, Jakarta Pusat',
    },
  });

  const menu = await prisma.menu.createManyAndReturn({
    data: menuAwal.map((m) => ({ ...m, userId: owner.id })),
  });

  const sekarang = Date.now();
  for (const p of pesananAwal) {
    const items = p.items.map(([idx, jumlah, keterangan]) => ({
      menuId: menu[idx].id,
      namaMenu: menu[idx].nama,
      harga: menu[idx].harga,
      jumlah,
      keterangan: keterangan ?? null,
    }));
    const dibuat = new Date(
      sekarang - p.hariLalu * 86_400_000 - p.menitLalu * 60_000,
    );
    await prisma.pesanan.create({
      data: {
        namaPelanggan: p.namaPelanggan,
        metodePembayaran: p.metodePembayaran,
        status: p.status,
        catatan: p.catatan ?? null,
        total: items.reduce((s, i) => s + i.harga * i.jumlah, 0),
        userId: owner.id,
        createdAt: dibuat,
        waktuSelesai:
          p.status === 'Selesai'
            ? new Date(dibuat.getTime() + 15 * 60_000)
            : null,
        items: { create: items },
      },
    });
  }

  console.log(
    `Seed selesai: 2 akun, ${menu.length} menu, ${pesananAwal.length} pesanan.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
