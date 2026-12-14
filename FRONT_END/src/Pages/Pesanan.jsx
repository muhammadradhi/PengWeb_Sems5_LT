import { useCallback, useState } from "react";
import DashboardLayout from "../Layouts/DashboardLayout";
import TabPesanan from "../Components/Molecules/TabPesanan";
import PesananList from "../Components/Organisms/PesananList";
import PesananDetail from "../Components/Organisms/PesananDetail";
import PesananForm from "../Components/Organisms/PesananForm";
import Button from "../Components/Atoms/Button";
import Alert from "../Components/Atoms/Alert";
import Spinner from "../Components/Atoms/Spinner";
import statusPesanan from "../data/statusPesanan";
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";
import { api } from "../lib/api";
import { kePesananUI, STATUS_BERIKUTNYA, tanggalISO } from "../lib/format";

const daftarTab = ["Baru", "Diproses", "Siap", "Selesai"];

const Pesanan = () => {
  const { user } = useAuth();
  const [tabAktif, setTabAktif] = useState("Baru");
  const [idDipilih, setIdDipilih] = useState(null);
  const [formTerbuka, setFormTerbuka] = useState(false);
  const [errorAksi, setErrorAksi] = useState("");

  const ambil = useCallback(() => {
    const hariIni = tanggalISO();
    const query =
      tabAktif === "Selesai"
        ? { status: "Selesai", dari: hariIni, sampai: hariIni, limit: 50 }
        : { status: tabAktif, urut: "terlama", limit: 50 };
    return Promise.all([api.get("/pesanan/ringkasan-status"), api.get("/pesanan", query)]);
  }, [tabAktif]);

  const { data, memuat, error, muatUlang } = useData(ambil);
  const [ringkasan, hasil] = data ?? [];
  const pesananTab = hasil ? hasil.data.map(kePesananUI).filter((p) => p.status === tabAktif) : [];

  let pesananDipilih = pesananTab.find((item) => item.id === idDipilih);
  if (!pesananDipilih) {
    pesananDipilih = pesananTab[0];
  }

  const gantiTab = (tab) => {
    setTabAktif(tab);
    setIdDipilih(null);
    setErrorAksi("");
  };

  const jalankan = async (aksi) => {
    setErrorAksi("");
    try {
      await aksi();
      await muatUlang();
    } catch (err) {
      setErrorAksi(err.message);
    }
  };

  const majukanStatus = (id) => {
    const pesanan = pesananTab.find((p) => p.id === id);
    if (!pesanan) return;
    jalankan(() => api.patch(`/pesanan/${id}/status`, { status: STATUS_BERIKUTNYA[pesanan.status] }));
  };

  const batalkan = (id) => {
    if (!window.confirm("Batalkan pesanan ini? Stok menu akan dikembalikan.")) return;
    jalankan(() => api.delete(`/pesanan/${id}`));
  };

  return (
    <DashboardLayout className="bg-gray-50 font-sans text-slate-900">
      <main className="mx-auto w-full max-w-[1232px] px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
        <section className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Pesanan</h1>
            <p className="mt-2 text-base text-gray-600">
              Kelola pesanan yang masuk dan proses pesanan pelanggan dengan tertib dan cepat.
            </p>
          </div>

          <Button
            onClick={() => setFormTerbuka(true)}
            disabled={!user.isOpen}
            className="w-fit px-6 py-3 text-base"
          >
            <ion-icon name="add-outline" />
            Buat Pesanan
          </Button>
        </section>

        {!user.isOpen && (
          <Alert jenis="info" className="mb-6">
            Warung sedang tutup. Buka warung dari halaman Beranda untuk menerima pesanan baru.
          </Alert>
        )}
        <Alert className="mb-6">{error || errorAksi}</Alert>

        <div className="mb-8 flex gap-4 overflow-x-auto border-b border-gray-200">
          {daftarTab.map((tab) => (
            <TabPesanan
              key={tab}
              label={statusPesanan[tab].tab}
              jumlah={ringkasan ? ringkasan[tab] : "-"}
              aktif={tab === tabAktif}
              onClick={() => gantiTab(tab)}
            />
          ))}
        </div>

        {memuat ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_420px]">
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold tracking-wider text-gray-700">
                  DAFTAR {statusPesanan[tabAktif].tab.toUpperCase()}
                  {tabAktif === "Selesai" && " HARI INI"}
                </h2>
                <p className="text-xs text-gray-600">Klik kartu untuk meninjau rincian</p>
              </div>

              <PesananList
                pesanan={pesananTab}
                teksKosong="Belum ada data Pesanan"
                idDipilih={pesananDipilih ? pesananDipilih.id : ""}
                onPilih={setIdDipilih}
                onAksi={majukanStatus}
              />
            </section>

            <PesananDetail pesanan={pesananDipilih} onAksi={majukanStatus} onBatal={batalkan} />
          </div>
        )}
      </main>

      {formTerbuka && (
        <PesananForm
          onClose={() => setFormTerbuka(false)}
          onTersimpan={() => {
            setFormTerbuka(false);
            if (tabAktif === "Baru") muatUlang();
            else gantiTab("Baru");
          }}
        />
      )}
    </DashboardLayout>
  );
};

export default Pesanan;
