import {
  BadGatewayException,
  HttpException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LlmService } from './llm.service';

describe('LlmService', () => {
  const buatService = (env: Record<string, string | undefined>) =>
    new LlmService({
      get: (key: string, bawaan?: unknown) => env[key] ?? bawaan,
    } as unknown as ConfigService);

  const fetchAsli = global.fetch;
  beforeAll(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    global.fetch = fetchAsli;
  });

  it('503 jika LLM_API_KEY belum diisi', async () => {
    await expect(
      buatService({}).chat([{ role: 'user', content: 'halo' }]),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('mengirim request format OpenAI ke Groq dan mengambil isi jawaban', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({ choices: [{ message: { content: ' Halo! ' } }] }),
    });
    global.fetch = fetchMock;

    const jawaban = await buatService({ LLM_API_KEY: 'kunci' }).chat([
      { role: 'user', content: 'halo' },
    ]);

    expect(jawaban).toBe('Halo!');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer kunci');
    const body = JSON.parse(init.body);
    expect(body.model).toBe('openai/gpt-oss-120b');
    expect(body.reasoning_effort).toBe('low');
  });

  it('bisa diarahkan ke penyedia lain lewat LLM_BASE_URL & LLM_MODEL', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({ choices: [{ message: { content: 'ok' } }] }),
    });
    global.fetch = fetchMock;

    await buatService({
      LLM_API_KEY: 'k',
      LLM_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
      LLM_MODEL: 'model-gemini-uji',
      LLM_REASONING_EFFORT: '',
    }).chat([{ role: 'user', content: 'x' }]);

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    );
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.model).toBe('model-gemini-uji');
    expect(body).not.toHaveProperty('reasoning_effort');
  });

  it('429 diteruskan sebagai Too Many Requests', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 429 });
    const err = await buatService({ LLM_API_KEY: 'k' })
      .chat([{ role: 'user', content: 'x' }])
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(HttpException);
    expect((err as HttpException).getStatus()).toBe(429);
  });

  it('502 jika penyedia LLM error atau jaringan gagal', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: () => Promise.resolve('error'),
    });
    await expect(
      buatService({ LLM_API_KEY: 'k' }).chat([{ role: 'user', content: 'x' }]),
    ).rejects.toBeInstanceOf(BadGatewayException);

    global.fetch = jest.fn().mockRejectedValue(new Error('ECONNRESET'));
    await expect(
      buatService({ LLM_API_KEY: 'k' }).chat([{ role: 'user', content: 'x' }]),
    ).rejects.toBeInstanceOf(BadGatewayException);
  });
});
