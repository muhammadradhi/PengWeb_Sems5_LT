export const ZONA_WAKTU = 'Asia/Jakarta';
const OFFSET_WIB = '+07:00';
const SATU_HARI_MS = 24 * 60 * 60 * 1000;

export function tanggalWib(waktu: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_WAKTU,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(waktu);
}

export function awalHariWib(tanggal: string): Date {
  return new Date(`${tanggal}T00:00:00.000${OFFSET_WIB}`);
}

export function tambahHari(tanggal: string, jumlah: number): string {
  const waktu = new Date(
    awalHariWib(tanggal).getTime() + jumlah * SATU_HARI_MS,
  );
  return tanggalWib(waktu);
}

export function rentangTanggal(dari: string, sampai: string = dari) {
  return {
    gte: awalHariWib(dari),
    lt: new Date(awalHariWib(sampai).getTime() + SATU_HARI_MS),
  };
}
