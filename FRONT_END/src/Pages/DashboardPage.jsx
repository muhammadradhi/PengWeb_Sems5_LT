import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../Layouts/DashboardLayout";
import StatCard from "../Components/Molecules/StatCard";
import PesananList from "../Components/Organisms/PesananList";
import InsightAI from "../Components/Organisms/InsightAI";
import Alert from "../Components/Atoms/Alert";
import Spinner from "../Components/Atoms/Spinner";
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";
import { api } from "../lib/api";
import { formatRupiah, kePesananUI, STATUS_BERIKUTNYA } from "../lib/format";

const DashboardPage = () => {
  const { user, ubahProfil } = useAuth();
  const [errorAksi, setErrorAksi] = useState("");
  const [mengubahStatus, setMengubahStatus] = useState(false);
  const isOpen = user.isOpen;

  const ambil = useCallback(
    () =>
      Promise.all([
        api.get("/pesanan/statistik"),
        api.get("/pesanan", { aktif: true, urut: "terlama", limit: 5 }),
      ]),
    [],
  );
  const { data, memuat, error, muatUlang } = useData(ambil);
  const [statistik, antrean] = data ?? [];
  const perluDiproses = antrean ? antrean.data.map(kePesananUI) : [];

  const today = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const majukanStatus = async (id) => {
    const pesanan = perluDiproses.find((p) => p.id === id);
    if (!pesanan) return;
    setErrorAksi("");
    try {
      await api.patch(`/pesanan/${id}/status`, { status: STATUS_BERIKUTNYA[pesanan.status] });
      await muatUlang();
    } catch (err) {
      setErrorAksi(err.message);
    }
  };

  const ubahStatusWarung = async () => {
    setErrorAksi("");
    setMengubahStatus(true);
    try {
      await ubahProfil({ isOpen: !isOpen });
    } catch (err) {
      setErrorAksi(err.message);
    } finally {
      setMengubahStatus(false);
    }
  };

  return (
    <DashboardLayout className="bg-white text-[#20211f]">
      <main className="mx-auto w-full max-w-275 px-5 pb-24 pt-8 sm:px-12 sm:pt-10">
        <section className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
              Selamat datang, {user.namaWarung}
            </h1>
            <p className="mt-2 text-sm text-[#626962]">Berikut ringkasan penjualan hari ini.</p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-md bg-[#f2f2f6] px-3 py-2 text-xs font-medium text-gray-700 sm:text-sm">
            <ion-icon name="calendar-outline" className="text-base" />
            <span>Hari ini, {today}</span>
          </div>
        </section>

        <section className="mb-8 flex flex-col gap-5 rounded-lg border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2186ff] text-white">
              <ion-icon name="storefront-outline" className="text-2xl" />
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <p className="text-xs font-medium tracking-wide text-gray-500 sm:text-sm">STATUS OPERASIONAL WARUNG</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${
                    isOpen ? "bg-blue-500" : "bg-gray-500"
                  }`}
                >
                  {isOpen ? "BUKA" : "TUTUP"}
                </span>
              </div>

              <p className="text-sm font-semibold text-gray-900 sm:text-base">
                {isOpen ? "Warung Buka — Siap Menerima Pesanan" : "Warung Tutup — Pesanan Dinonaktifkan"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={ubahStatusWarung}
            disabled={mengubahStatus}
            className="inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60 sm:text-sm"
          >
            <ion-icon name="power-outline" className="text-lg" />
            {isOpen ? "Tutup Warung Sementara" : "Buka Warung Kembali"}
          </button>
        </section>

        <Alert className="mb-6">{error || errorAksi}</Alert>

        {memuat && !data ? (
          <Spinner />
        ) : (
          statistik && (
            <section className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <StatCard
                title="Pendapatan Hari Ini"
                icon="wallet-outline"
                value={formatRupiah(statistik.pendapatan)}
                caption={statistik.jumlahSelesai + " transaksi selesai hari ini"}
                note="Dihitung dari pesanan berstatus Selesai"
                noteIcon="information-circle-outline"
              />

              <StatCard
                title="Total Pesanan Hari Ini"
                icon="receipt-outline"
                value={statistik.jumlahPesanan + " Pesanan"}
                caption={statistik.antreanAktif + " pesanan masih diproses"}
                note={statistik.antreanAktif + " antrean dapur saat ini"}
                noteIcon="checkmark-circle-outline"
              />
            </section>
          )
        )}

        <InsightAI />

        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-sm bg-[#e9e9e2] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#28523b]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#28523b]" />
                DAPUR STANDBY
              </div>
              <h2 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">Pesanan Perlu Diproses</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#626962]">
                Pesanan berikut membutuhkan tindakan segera dari dapur.
              </p>
            </div>

            {antrean && antrean.meta.total > perluDiproses.length && (
              <Link to="/pesanan" className="text-sm font-semibold text-[#2186ff] hover:underline">
                Lihat semua ({antrean.meta.total}) →
              </Link>
            )}
          </div>

          {data && (
            <PesananList
              pesanan={perluDiproses}
              teksKosong="Tidak Ada Pesanan yang Perlu Diproses"
              idDipilih=""
              onPilih={() => {}}
              onAksi={majukanStatus}
            />
          )}
        </section>
      </main>
    </DashboardLayout>
  );
};

export default DashboardPage;
