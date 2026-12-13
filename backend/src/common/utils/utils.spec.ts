import { bersihkanTeks } from './sanitize';
import { rentangTanggal, tambahHari, tanggalWib } from './tanggal';

describe('sanitize', () => {
  it('membuang tag HTML dan spasi berlebih di ujung', () => {
    expect(bersihkanTeks('  <script>alert(1)</script>Soto <b>Ayam</b> ')).toBe(
      'alert(1)Soto Ayam',
    );
  });

  it('membiarkan nilai non-string', () => {
    expect(bersihkanTeks(5)).toBe(5);
  });
});

describe('tanggal (WIB)', () => {
  it('tengah malam UTC sudah hari berikutnya di WIB', () => {
    expect(tanggalWib(new Date('2026-12-13T18:00:00Z'))).toBe('2026-12-14');
  });

  it('rentang satu hari dimulai pukul 00:00 WIB', () => {
    const r = rentangTanggal('2026-12-14');
    expect(r.gte.toISOString()).toBe('2026-12-13T17:00:00.000Z');
    expect(r.lt.toISOString()).toBe('2026-12-14T17:00:00.000Z');
  });

  it('tambahHari melewati pergantian bulan', () => {
    expect(tambahHari('2026-12-01', -1)).toBe('2026-11-30');
  });
});
