import { useCallback, useState } from "react";
import DashboardLayout from "../Layouts/DashboardLayout";
import MenuStatCard from "../Components/Molecules/MenuStatCard";
import MenuList from "../Components/Organisms/MenuList";
import MenuForm from "../Components/Organisms/MenuForm";
import Button from "../Components/Atoms/Button";
import Alert from "../Components/Atoms/Alert";
import Spinner from "../Components/Atoms/Spinner";
import { useData } from "../hooks/useData";
import { api } from "../lib/api";

const Menu = () => {
  const [showForm, setShowForm] = useState(false);
  const [menuDipilih, setMenuDipilih] = useState(null);

  const ambil = useCallback(() => api.get("/menu"), []);
  const { data, memuat, error, muatUlang } = useData(ambil);
  const menu = data ?? [];

  const menuAktif = menu.filter((item) => item.stok > 0);

  let totalPorsi = 0;
  menu.forEach((item) => {
    totalPorsi = totalPorsi + item.stok;
  });

  const bukaFormTambah = () => {
    setMenuDipilih(null);
    setShowForm(true);
  };

  const bukaFormEdit = (item) => {
    setMenuDipilih(item);
    setShowForm(true);
  };

  const tutupForm = () => {
    setShowForm(false);
  };

  const simpanMenu = async (dataMenu) => {
    if (menuDipilih) {
      await api.patch(`/menu/${menuDipilih.id}`, dataMenu);
    } else {
      await api.post("/menu", dataMenu);
    }
    await muatUlang();
  };

  const hapusMenu = async (id) => {
    await api.delete(`/menu/${id}`);
    await muatUlang();
  };

  return (
    <DashboardLayout>

      <main className="mx-auto w-full max-w-[1232px] px-4 pb-24 pt-8 sm:px-6">
        <section className="mb-8 flex flex-col gap-5 border-b border-gray-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-success">
              <ion-icon name="restaurant-outline" />
              PENGELOLAAN STOK & MENU HARIAN
            </span>

            <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
              Menu Saya
            </h1>

            <p className="mt-2 text-sm text-gray-600 sm:text-base">
              Atur makanan, harga, dan jumlah porsi yang tersedia untuk dijual
              hari ini.
            </p>
          </div>

          <Button onClick={bukaFormTambah} className="w-fit px-8 py-3.5 text-base font-medium sm:text-lg">
            <ion-icon name="add-outline" />
            Tambah Menu
          </Button>
        </section>

        <Alert className="mb-6">{error}</Alert>

        <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MenuStatCard
            title="Total Menu Aktif"
            value={menuAktif.length + " Menu"}
            caption="Siap dipesan pembeli"
            icon="checkmark-circle-outline"
            warnaAngka="text-gray-900"
          />

          <MenuStatCard
            title="Porsi Tersedia"
            value={totalPorsi + " Porsi"}
            caption="Gabungan seluruh menu"
            icon="archive-outline"
            warnaAngka="text-success"
          />
        </section>

        <section>
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              Daftar Menu & Stok Hari Ini
              <span className="rounded-full bg-gray-200 px-2 py-0.5 font-sans text-xs font-semibold text-gray-700">
                {menu.length} Item
              </span>
            </h2>

            <p className="text-xs text-gray-600">
              Stok otomatis berkurang saat kasir membuat pesanan
            </p>
          </div>

          {memuat ? <Spinner /> : <MenuList menu={menu} onEdit={bukaFormEdit} />}
        </section>
      </main>

      {showForm && (
        <MenuForm menuAwal={menuDipilih} onSimpan={simpanMenu} onHapus={hapusMenu} onClose={tutupForm} />
      )}
    </DashboardLayout>
  );
};

export default Menu;
