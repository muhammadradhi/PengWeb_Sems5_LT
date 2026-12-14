import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PesananService } from '../pesanan/pesanan.service';
import { BATAS_STOK_MENIPIS } from '../menu/menu.service';
import { LlmService, PesanLlm } from './llm.service';
import {
  DeskripsiMenuDto,
  TaglineWarungDto,
  TanyaAsistenDto,
} from './dto/ai.dto';

const CACHE_INSIGHT_MS = 10 * 60 * 1000;

const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;

@Injectable()
export class AiService {
  private readonly cacheInsight = new Map<
    number,
    { insight: string; dibuatPada: string; kedaluwarsa: number }
  >();

  constructor(
    private readonly llm: LlmService,
    private readonly prisma: PrismaService,
    private readonly pesananService: PesananService,
  ) {}

  async deskripsiMenu(dto: DeskripsiMenuDto) {
    const detail = [
      `Nama menu: ${dto.nama}`,
      `Kategori: ${dto.kategori}`,
      dto.harga !== undefined ? `Harga: ${rupiah(dto.harga)}` : '',
      dto.catatan ? `Catatan penjual: ${dto.catatan}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const hasil = await this.llm.chat(
      [
        {
          role: 'system',
          content:
            'Kamu copywriter menu untuk warung makan UMKM di Indonesia. ' +
            'Tulis SATU kalimat deskripsi menu yang menggugah selera, maksimal 25 kata, ' +
            'dalam bahasa Indonesia yang sederhana. Jangan memakai emoji, tanda kutip, ' +
            'atau mengarang harga/promo. Balas hanya dengan kalimat deskripsinya.',
        },
        { role: 'user', content: detail },
      ],
      { maxTokens: 512, temperature: 0.8 },
    );

    return { deskripsi: this.rapikan(hasil).slice(0, 500) };
  }

  async insightPenjualan(userId: number, segarkan = false) {
    const cache = this.cacheInsight.get(userId);
    if (!segarkan && cache && cache.kedaluwarsa > Date.now()) {
      return {
        insight: cache.insight,
        dibuatPada: cache.dibuatPada,
        dariCache: true,
      };
    }

    const konteks = await this.konteksWarung(userId);
    const insight = await this.llm.chat(
      [
        {
          role: 'system',
          content:
            'Kamu konsultan bisnis untuk pemilik warung UMKM di Indonesia. ' +
            'Berdasarkan data yang diberikan, tulis analisis singkat dalam bahasa Indonesia: ' +
            '1 kalimat ringkasan kondisi hari ini, lalu 3 saran konkret berupa poin "- ". ' +
            'Gunakan angka dari data, jangan mengarang data yang tidak ada. Maksimal 120 kata, tanpa emoji.',
        },
        { role: 'user', content: konteks },
      ],
      { maxTokens: 1024, temperature: 0.4 },
    );

    const dibuatPada = new Date().toISOString();
    this.cacheInsight.set(userId, {
      insight,
      dibuatPada,
      kedaluwarsa: Date.now() + CACHE_INSIGHT_MS,
    });
    return { insight, dibuatPada, dariCache: false };
  }

  async tanyaAsisten(userId: number, dto: TanyaAsistenDto) {
    const konteks = await this.konteksWarung(userId);
    const messages: PesanLlm[] = [
      {
        role: 'system',
        content:
          'Kamu "Asisten Warung", membantu pemilik warung UMKM mengelola menu, stok, pesanan, ' +
          'harga, dan promosi. Jawab dalam bahasa Indonesia yang ramah dan ringkas (maksimal 150 kata). ' +
          'Gunakan data warung berikut bila relevan dan jangan mengarang angka. ' +
          'Jika pertanyaan di luar urusan usaha/warung, tolak dengan sopan.\n\n' +
          `DATA WARUNG:\n${konteks}`,
      },
      ...(dto.riwayat ?? []).slice(-10),
      { role: 'user', content: dto.pertanyaan },
    ];

    const jawaban = await this.llm.chat(messages, { maxTokens: 1024 });
    return { jawaban };
  }

  async rekomendasiStok(userId: number) {
    const konteks = await this.konteksWarung(userId);
    const rekomendasi = await this.llm.chat(
      [
        {
          role: 'system',
          content:
            'Kamu asisten pengelola stok untuk warung UMKM di Indonesia. ' +
            'Berdasarkan data, pilih maksimal 5 menu yang paling perlu ditambah stoknya untuk besok. ' +
            'Utamakan menu yang habis atau menipis dan menu yang paling laris. ' +
            'Tulis setiap menu dalam satu baris dengan format "- Nama menu: tambah X porsi, alasan singkat". ' +
            'Hanya gunakan menu yang ada di data, tanpa emoji.',
        },
        { role: 'user', content: konteks },
      ],
      { maxTokens: 1024, temperature: 0.3 },
    );

    return { rekomendasi, dibuatPada: new Date().toISOString() };
  }

  async taglineWarung(dto: TaglineWarungDto) {
    const detail = [
      `Nama warung: ${dto.namaWarung}`,
      `Jenis usaha: ${dto.kategoriUsaha}`,
      dto.alamat ? `Lokasi: ${dto.alamat}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const hasil = await this.llm.chat(
      [
        {
          role: 'system',
          content:
            'Kamu copywriter untuk usaha kuliner kecil di Indonesia. ' +
            'Buat SATU tagline promosi yang singkat dan mudah diingat, maksimal 10 kata, ' +
            'dalam bahasa Indonesia. Jangan memakai emoji atau tanda kutip. ' +
            'Balas hanya dengan tagline-nya.',
        },
        { role: 'user', content: detail },
      ],
      { maxTokens: 256, temperature: 0.9 },
    );

    return { tagline: this.rapikan(hasil).slice(0, 150) };
  }

  private async konteksWarung(userId: number): Promise<string> {
    const [warung, menu, statistik] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { namaWarung: true, kategoriUsaha: true, isOpen: true },
      }),
      this.prisma.menu.findMany({
        where: { userId },
        select: {
          nama: true,
          harga: true,
          stok: true,
          stokAwal: true,
          kategori: true,
        },
        orderBy: { nama: 'asc' },
        take: 50,
      }),
      this.pesananService.statistik(userId),
    ]);

    const daftarMenu = menu.length
      ? menu
          .map((m) => {
            const tanda =
              m.stok === 0
                ? ' [HABIS]'
                : m.stok <= BATAS_STOK_MENIPIS
                  ? ' [MENIPIS]'
                  : '';
            return `- ${m.nama} (${m.kategori}) ${rupiah(m.harga)}, stok ${m.stok}/${m.stokAwal}${tanda}`;
          })
          .join('\n')
      : '- (belum ada menu)';

    const terlaris = statistik.menuTerlaris.length
      ? statistik.menuTerlaris
          .map((m) => `${m.namaMenu} (${m.terjual})`)
          .join(', ')
      : 'belum ada';

    const mingguan = statistik.penjualan7Hari
      .map(
        (h) =>
          `${h.tanggal}: ${rupiah(h.pendapatan)} (${h.jumlahTransaksi} transaksi)`,
      )
      .join('; ');

    return [
      `Warung: ${warung?.namaWarung ?? '-'} (${warung?.kategoriUsaha ?? '-'}), status ${warung?.isOpen ? 'BUKA' : 'TUTUP'}`,
      `Tanggal: ${statistik.tanggal}`,
      `Pendapatan hari ini: ${rupiah(statistik.pendapatan)} dari ${statistik.jumlahSelesai} pesanan selesai (total ${statistik.jumlahPesanan} pesanan masuk)`,
      `Antrean dapur: ${statistik.perStatus.Baru} baru, ${statistik.perStatus.Diproses} diproses, ${statistik.perStatus.Siap} siap diambil`,
      `Menu terlaris 7 hari: ${terlaris}`,
      `Penjualan 7 hari: ${mingguan}`,
      `Daftar menu:\n${daftarMenu}`,
    ].join('\n');
  }

  private rapikan(teks: string) {
    return teks.replace(/^["'“”\s]+|["'“”\s]+$/g, '').replace(/\s+/g, ' ');
  }
}
