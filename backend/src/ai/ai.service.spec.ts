import { PrismaService } from '../prisma/prisma.service';
import { PesananService } from '../pesanan/pesanan.service';
import { AiService } from './ai.service';
import { LlmService } from './llm.service';

describe('AiService', () => {
  const llm = { chat: jest.fn() };
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        namaWarung: 'Warung Uji',
        kategoriUsaha: 'warteg',
        isOpen: true,
      }),
    },
    menu: {
      findMany: jest.fn().mockResolvedValue([
        {
          nama: 'Soto',
          harga: 15000,
          stok: 0,
          stokAwal: 10,
          kategori: 'Makanan Utama',
        },
        {
          nama: 'Es Teh',
          harga: 5000,
          stok: 3,
          stokAwal: 20,
          kategori: 'Minuman',
        },
      ]),
    },
  };
  const pesananService = {
    statistik: jest.fn().mockResolvedValue({
      tanggal: '2026-12-13',
      pendapatan: 50000,
      jumlahPesanan: 4,
      jumlahSelesai: 3,
      perStatus: { Baru: 1, Diproses: 0, Siap: 0, Selesai: 3 },
      menuTerlaris: [{ namaMenu: 'Soto', terjual: 5 }],
      penjualan7Hari: [
        { tanggal: '2026-12-13', pendapatan: 50000, jumlahTransaksi: 3 },
      ],
    }),
  };
  let service: AiService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AiService(
      llm as unknown as LlmService,
      prisma as unknown as PrismaService,
      pesananService as unknown as PesananService,
    );
  });

  it('deskripsiMenu: merapikan tanda kutip dari jawaban LLM', async () => {
    llm.chat.mockResolvedValue('"Soto bening hangat dengan suwiran ayam."');
    const hasil = await service.deskripsiMenu({
      nama: 'Soto',
      kategori: 'Makanan Utama',
    });
    expect(hasil.deskripsi).toBe('Soto bening hangat dengan suwiran ayam.');
    expect(llm.chat.mock.calls[0][0][1].content).toContain('Nama menu: Soto');
  });

  it('insightPenjualan: memakai data warung dan menyimpan hasil di cache', async () => {
    llm.chat.mockResolvedValue('Ringkasan.\n- Saran 1');

    const pertama = await service.insightPenjualan(1);
    const kedua = await service.insightPenjualan(1);

    expect(pertama.dariCache).toBe(false);
    expect(kedua.dariCache).toBe(true);
    expect(llm.chat).toHaveBeenCalledTimes(1);

    const konteks = llm.chat.mock.calls[0][0][1].content as string;
    expect(konteks).toContain(
      'Soto (Makanan Utama) Rp15.000, stok 0/10 [HABIS]',
    );
    expect(konteks).toContain('Es Teh (Minuman) Rp5.000, stok 3/20 [MENIPIS]');
    expect(konteks).toContain('Pendapatan hari ini: Rp50.000');
  });

  it('insightPenjualan: segarkan=true mengabaikan cache', async () => {
    llm.chat.mockResolvedValue('A');
    await service.insightPenjualan(2);
    await service.insightPenjualan(2, true);
    expect(llm.chat).toHaveBeenCalledTimes(2);
  });

  it('tanyaAsisten: menyertakan riwayat percakapan dan data warung', async () => {
    llm.chat.mockResolvedValue('Tambah stok Soto.');
    const hasil = await service.tanyaAsisten(1, {
      pertanyaan: 'Stok apa yang perlu ditambah?',
      riwayat: [
        { role: 'user', content: 'Halo' },
        { role: 'assistant', content: 'Halo juga' },
      ],
    });

    expect(hasil.jawaban).toBe('Tambah stok Soto.');
    const pesan = llm.chat.mock.calls[0][0];
    expect(pesan[0].role).toBe('system');
    expect(pesan[0].content).toContain('Warung Uji');
    expect(pesan.slice(1).map((p: { content: string }) => p.content)).toEqual([
      'Halo',
      'Halo juga',
      'Stok apa yang perlu ditambah?',
    ]);
  });

  it('taglineWarung: memakai nama & jenis usaha, membuang tanda kutip', async () => {
    llm.chat.mockResolvedValue('"Rasa Rumahan, Harga Teman"');

    const hasil = await service.taglineWarung({
      namaWarung: 'Warung Bu Tari',
      kategoriUsaha: 'warteg',
      alamat: 'Jl. Melati 12',
    });

    expect(hasil.tagline).toBe('Rasa Rumahan, Harga Teman');
    const detail = llm.chat.mock.calls[0][0][1].content as string;
    expect(detail).toContain('Nama warung: Warung Bu Tari');
    expect(detail).toContain('Jenis usaha: warteg');
    expect(detail).toContain('Lokasi: Jl. Melati 12');
  });

  it('rekomendasiStok: mengirim data stok & penjualan ke LLM', async () => {
    llm.chat.mockResolvedValue('- Soto: tambah 10 porsi, stok habis');

    const hasil = await service.rekomendasiStok(1);

    expect(hasil.rekomendasi).toBe('- Soto: tambah 10 porsi, stok habis');
    expect(hasil.dibuatPada).toEqual(expect.any(String));
    const konteks = llm.chat.mock.calls[0][0][1].content as string;
    expect(konteks).toContain('[HABIS]');
    expect(konteks).toContain('Menu terlaris 7 hari: Soto (5)');
  });
});
