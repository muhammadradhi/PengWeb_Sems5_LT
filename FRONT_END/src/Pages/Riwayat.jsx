import { useCallback, useState } from "react";
import DashboardLayout from "../Layouts/DashboardLayout";
import Button from "../Components/Atoms/Button";
import Alert from "../Components/Atoms/Alert";
import Spinner from "../Components/Atoms/Spinner";
import { useData } from "../hooks/useData";
import { api } from "../lib/api";
import { formatJam, formatRupiah, formatTanggal, geserTanggal, tanggalISO } from "../lib/format";

const ITEM_PER_HALAMAN = 4;

const formatTanggalPanjang = (iso) => formatTanggal(iso, "long");
const formatTanggalPendek = (iso) => formatTanggal(`${iso}T12:00:00+07:00`, "short");

const RiwayatTransaksi = () => {
  const [filter, setFilter] = useState("hari-ini");
  const [tanggalDipilih, setTanggalDipilih] = useState("");
  const [halaman, setHalaman] = useState(1);
  const [transaksiTerpilih, setTransaksiTerpilih] = useState(null);

  const tanggalHariIni = tanggalISO();

  let dari = tanggalHariIni;
  let sampai = tanggalHariIni;
  if (filter === "7-hari") dari = geserTanggal(tanggalHariIni, -6);
  if (filter === "tanggal" && tanggalDipilih) {
    dari = tanggalDipilih;
    sampai = tanggalDipilih;
  }
  const tanggalTampil = filter === "tanggal" && tanggalDipilih ? tanggalDipilih : tanggalHariIni;

  const ambil = useCallback(
    () =>
      api.get("/pesanan", {
        status: "Selesai",
        dari,
        sampai,
        page: halaman,
        limit: ITEM_PER_HALAMAN,
      }),
    [dari, sampai, halaman],
  );
  const { data, memuat, error } = useData(ambil);

  const tampil = (data?.data ?? []).map((item) => ({
    id: item.id,
    kode: item.kode,
    pelanggan: item.namaPelanggan,
    tanggal: item.createdAt,
    jam: formatJam(item.waktuSelesai || item.createdAt),
    items: item.items.map((menu) => ({
      id: menu.id,
      nama: menu.namaMenu,
      qty: menu.jumlah,
      harga: menu.harga,
      keterangan: menu.keterangan,
    })),
    metode: item.metodePembayaran,
    total: item.total,
    status: item.status,
  }));

  const jumlahTransaksi = data?.meta.total ?? 0;
  const totalPenjualan = data?.meta.totalNilai ?? 0;
  const totalHalaman = data?.meta.totalPages ?? 1;
  const mulai = (halaman - 1) * ITEM_PER_HALAMAN;

  const labelPeriode =
    filter === "hari-ini"
      ? "hari ini"
      : filter === "7-hari"
      ? "7 hari terakhir"
      : "pada " + formatTanggalPendek(tanggalTampil);

  const bukaDetail = (transaksi) => {
    setTransaksiTerpilih(transaksi);
  };

  const tutupDetail = () => {
    setTransaksiTerpilih(null);
  };

  const ubahFilter = (nilai) => {
    setFilter(nilai);
    setHalaman(1);
  };

  const ubahTanggal = (e) => {
    setTanggalDipilih(e.target.value);
    setFilter("tanggal");
    setHalaman(1);
  };

  const cetakLaporan = () => {
    window.print();
  };

  const ringkasItem = (items) => items.map((i) => `${i.qty}x ${i.nama}`).join(", ");

  const kelasFilter = (aktif) =>
    `rounded-lg px-5 py-2.5 text-sm font-medium transition ${
      aktif
        ? "bg-[#2186ff] text-white shadow-sm"
        : "bg-white text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <DashboardLayout>

      <main className="mx-auto w-full max-w-[1232px] px-4 pb-24 pt-8 sm:px-6">
        <section className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-gray-900">
              <span className="h-2 w-2 rounded-full bg-gray-900" />
              LAPORAN PENJUALAN KASIR
            </span>

            <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
              Riwayat Transaksi
            </h1>

            <p className="mt-2 text-sm text-gray-700 sm:text-base">
              Lihat penjualan dan pembayaran yang sudah tercatat.
            </p>
          </div>

          <Button
            onClick={cetakLaporan}
            className="w-fit gap-2 px-6 py-3 text-base font-medium"
          >
            <ion-icon name="print-outline" />
            Cetak Laporan
          </Button>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg text-gray-700">Total Penjualan</p>
                <p className="mt-1 text-4xl font-bold text-gray-900 sm:text-5xl">
                  {formatRupiah(totalPenjualan)}
                </p>
              </div>

              <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#2186ff] text-3xl text-white">
                <ion-icon name="cash-outline" />
              </span>
            </div>

            <p className="mt-8 flex items-center gap-2 text-sm text-gray-600">
              <ion-icon name="checkmark-circle-outline" class="text-xl text-gray-900" />
              Berdasarkan transaksi selesai pada periode ini
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg text-gray-700">Jumlah Transaksi</p>
                <p className="mt-1 text-4xl font-bold text-gray-900 sm:text-5xl">
                  {jumlahTransaksi} Transaksi
                </p>
              </div>

              <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-gray-100 text-3xl text-gray-900">
                <ion-icon name="receipt-outline" />
              </span>
            </div>

            <p className="mt-8 flex items-center gap-2 text-sm text-gray-600">
              <ion-icon name="restaurant-outline" class="text-xl text-gray-900" />
              Pesanan berhasil disajikan & dibayar
            </p>
          </div>
        </section>

        <section className="mb-10 flex flex-col gap-3 rounded-xl bg-gray-200/60 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => ubahFilter("hari-ini")}
              className={kelasFilter(filter === "hari-ini")}
            >
              Hari Ini
            </button>

            <button
              type="button"
              onClick={() => ubahFilter("7-hari")}
              className={kelasFilter(filter === "7-hari")}
            >
              7 Hari Terakhir
            </button>

            <label
              className={`flex cursor-pointer items-center gap-2 ${kelasFilter(
                filter === "tanggal"
              )}`}
            >
              <ion-icon name="calendar-outline" class="text-lg" />
              <span>
                Pilih Tanggal:{" "}
                <span className="font-semibold">
                  {formatTanggalPendek(tanggalTampil)}
                </span>
              </span>
              <input
                type="date"
                value={tanggalDipilih}
                onChange={ubahTanggal}
                className="sr-only"
              />
            </label>
          </div>

          <p className="px-2 text-xs font-semibold text-gray-700 sm:text-sm">
            Zona Waktu: WIB (Jakarta)
          </p>
        </section>

        <section>
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-2xl font-bold">Daftar Transaksi</h2>

            <p className="text-sm text-gray-700">
              Menampilkan {jumlahTransaksi} transaksi selesai {labelPeriode}
            </p>
          </div>

          <Alert className="mb-4">{error}</Alert>

          {memuat ? (
            <Spinner />
          ) : tampil.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center text-gray-500 shadow-sm">
              Belum ada transaksi pada periode ini.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {tampil.map((t) => (
                <article
                  key={t.id}
                  className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-xl font-bold text-gray-900">
                        #{t.kode}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                      <span className="font-semibold text-gray-900">
                        {t.pelanggan}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                      <span className="text-sm text-gray-600">
                        {formatTanggalPanjang(t.tanggal)} · {t.jam} WIB
                      </span>
                    </div>

                    <p className="mt-3 text-base text-gray-900">
                      {ringkasItem(t.items)}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-800">
                        <ion-icon
                          name={t.metode === "QRIS" ? "qr-code-outline" : "cash-outline"}
                          class="text-base text-gray-900"
                        />
                        Metode: {t.metode === "QRIS" ? "QRIS" : "Tunai (Cash)"}
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded bg-[#2186ff] px-3 py-1.5 text-sm font-medium text-white">
                        <span className="h-2 w-2 rounded-full bg-white" />
                        {t.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col sm:items-end">
                    <p className="text-sm text-gray-700">Total Pembayaran</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {formatRupiah(t.total)}
                    </p>

                    <button
                      type="button"
                      onClick={() => bukaDetail(t)}
                      className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-gray-100 px-8 py-3 text-sm font-medium text-gray-900 transition hover:bg-gray-200"
                    >
                      Lihat Detail
                      <ion-icon name="chevron-forward-outline" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-600">
              Menampilkan {jumlahTransaksi === 0 ? 0 : mulai + 1} -{" "}
              {Math.min(mulai + ITEM_PER_HALAMAN, jumlahTransaksi)} dari{" "}
              {jumlahTransaksi} transaksi
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={halaman === 1}
                onClick={() => setHalaman(halaman - 1)}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-gray-100"
              >
                Sebelumnya
              </button>

              <button
                type="button"
                disabled={halaman >= totalHalaman}
                onClick={() => setHalaman(halaman + 1)}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-gray-100"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </section>
      </main>

      {transaksiTerpilih && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={tutupDetail}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-detail-transaksi"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5">
              <div>
                <p className="text-xs font-bold tracking-wide text-gray-500">
                  DETAIL TRANSAKSI
                </p>
                <h2
                  id="judul-detail-transaksi"
                  className="mt-1 text-2xl font-bold text-gray-900"
                >
                  #{transaksiTerpilih.kode}
                </h2>
              </div>

              <button
                type="button"
                onClick={tutupDetail}
                aria-label="Tutup detail transaksi"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-2xl leading-none text-gray-700 transition hover:bg-gray-200"
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </div>

            <div className="px-6 py-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-gray-500">
                    NAMA PELANGGAN
                  </p>
                  <p className="mt-1 text-base font-semibold text-gray-900">
                    {transaksiTerpilih.pelanggan}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wide text-gray-500">
                    TANGGAL &amp; JAM
                  </p>
                  <p className="mt-1 text-base text-gray-900">
                    {formatTanggalPanjang(transaksiTerpilih.tanggal)} ·{" "}
                    {transaksiTerpilih.jam} WIB
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wide text-gray-500">
                    METODE PEMBAYARAN
                  </p>
                  <p className="mt-1 inline-flex items-center gap-2 text-base text-gray-900">
                    <ion-icon
                      name={
                        transaksiTerpilih.metode === "QRIS"
                          ? "qr-code-outline"
                          : "cash-outline"
                      }
                      class="text-base text-gray-900"
                    />
                    {transaksiTerpilih.metode === "QRIS"
                      ? "QRIS"
                      : "Tunai (Cash)"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wide text-gray-500">
                    STATUS
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1.5 rounded bg-[#2186ff] px-3 py-1.5 text-sm font-medium text-white">
                    <span className="h-2 w-2 rounded-full bg-white" />
                    {transaksiTerpilih.status}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-sm font-semibold tracking-wide text-gray-700">
                  DAFTAR MENU
                </h3>

                <div className="mt-3 divide-y divide-gray-100 rounded-lg bg-gray-50 px-4">
                  {transaksiTerpilih.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="text-base text-gray-900">
                          {item.qty}x {item.nama}
                        </p>
                        {item.keterangan && (
                          <p className="mt-0.5 text-xs text-gray-500">
                            {item.keterangan}
                          </p>
                        )}
                      </div>
                      <p className="shrink-0 text-sm text-gray-700">
                        {formatRupiah(item.harga * item.qty)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700">
                    Total Pembayaran
                  </span>
                  <span className="text-2xl font-bold text-gray-900">
                    {formatRupiah(transaksiTerpilih.total)}
                  </span>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default RiwayatTransaksi;