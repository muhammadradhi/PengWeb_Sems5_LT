const ZONA = "Asia/Jakarta";

export const formatRupiah = (angka) => "Rp " + Number(angka || 0).toLocaleString("id-ID");

export const formatJam = (iso) =>
  iso
    ? new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: ZONA }).format(new Date(iso))
    : "";

export const formatTanggal = (iso, bulan = "long") =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: bulan, year: "numeric", timeZone: ZONA }).format(
    new Date(iso),
  );

export const tanggalISO = (waktu = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: ZONA }).format(waktu);

export const geserTanggal = (iso, hari) => {
  const waktu = new Date(`${iso}T12:00:00+07:00`);
  waktu.setUTCDate(waktu.getUTCDate() + hari);
  return tanggalISO(waktu);
};

export const kePesananUI = (p) => ({
  id: p.id,
  kode: p.kode,
  namaPelanggan: p.namaPelanggan,
  waktuMasuk: formatJam(p.createdAt),
  waktuSelesai: formatJam(p.waktuSelesai),
  tanggal: p.createdAt,
  metodePembayaran: p.metodePembayaran,
  status: p.status,
  catatan: p.catatan ?? "",
  total: p.total,
  items: p.items.map((item) => ({
    id: item.id,
    nama: item.namaMenu,
    jumlah: item.jumlah,
    harga: item.harga,
    keterangan: item.keterangan ?? "",
  })),
});

export const STATUS_BERIKUTNYA = {
  Baru: "Diproses",
  Diproses: "Siap",
  Siap: "Selesai",
};
