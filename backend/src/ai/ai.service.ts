import { Injectable } from '@nestjs/common';
import { LlmService } from './llm.service';
import { DeskripsiMenuDto } from './dto/ai.dto';

const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;

@Injectable()
export class AiService {
  constructor(private readonly llm: LlmService) {}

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

  private rapikan(teks: string) {
    return teks.replace(/^["'“”\s]+|["'“”\s]+$/g, '').replace(/\s+/g, ' ');
  }
}
