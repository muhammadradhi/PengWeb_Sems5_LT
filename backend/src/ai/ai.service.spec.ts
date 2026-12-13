import { AiService } from './ai.service';
import { LlmService } from './llm.service';

describe('AiService', () => {
  const llm = { chat: jest.fn() };
  let service: AiService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AiService(llm as unknown as LlmService);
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
});
