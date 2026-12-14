import {
  BadGatewayException,
  GatewayTimeoutException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface PesanLlm {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ResponsChatCompletion {
  choices?: { message?: { content?: string } }[];
}

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);

  constructor(private readonly config: ConfigService) {}

  get model(): string {
    return this.config.get('LLM_MODEL', 'openai/gpt-oss-120b');
  }

  async chat(
    messages: PesanLlm[],
    opsi: { maxTokens?: number; temperature?: number } = {},
  ): Promise<string> {
    const apiKey = this.config.get<string>('LLM_API_KEY');
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'Fitur AI belum dikonfigurasi (LLM_API_KEY kosong)',
      );
    }
    const baseUrl = this.config
      .get<string>('LLM_BASE_URL', 'https://api.groq.com/openai/v1')
      .replace(/\/+$/, '');
    const timeoutMs = Number(this.config.get('LLM_TIMEOUT_MS', 30_000));
    const reasoningEffort = this.config.get<string>(
      'LLM_REASONING_EFFORT',
      'low',
    );

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: opsi.temperature ?? 0.6,
          max_tokens: opsi.maxTokens ?? 1024,
          ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
        }),
        signal: controller.signal,
      });

      if (res.status === 429) {
        throw new HttpException(
          'Kuota layanan AI sedang penuh, coba lagi sebentar lagi',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      if (!res.ok) {
        const detail = await res.text().catch(() => '');
        this.logger.error(`LLM error ${res.status}: ${detail.slice(0, 300)}`);
        throw new BadGatewayException('Layanan AI sedang bermasalah');
      }

      const data = (await res.json()) as ResponsChatCompletion;
      const isi = data.choices?.[0]?.message?.content?.trim();
      if (!isi) {
        throw new BadGatewayException('Layanan AI tidak memberikan jawaban');
      }
      return isi;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new GatewayTimeoutException(
          'Layanan AI tidak merespons, coba lagi',
        );
      }
      this.logger.error('Gagal menghubungi layanan AI', error);
      throw new BadGatewayException('Gagal menghubungi layanan AI');
    } finally {
      clearTimeout(timer);
    }
  }
}
