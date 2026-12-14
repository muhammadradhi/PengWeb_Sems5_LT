import { useCallback, useState } from "react";
import Button from "../Atoms/Button";
import Alert from "../Atoms/Alert";
import Spinner from "../Atoms/Spinner";
import { api } from "../../lib/api";
import { useData } from "../../hooks/useData";
import { formatRupiah } from "../../lib/format";

const inputClass = "w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600";
const labelClass = "mb-2 block text-[11px] font-bold tracking-wide text-gray-900";

const PesananForm = ({ onClose, onTersimpan }) => {
  const ambilMenu = useCallback(() => api.get("/menu"), []);
  const { data: daftarMenu, memuat, error: errorMenu } = useData(ambilMenu);

  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [metodePembayaran, setMetodePembayaran] = useState("Tunai");
  const [catatan, setCatatan] = useState("");
  const [jumlah, setJumlah] = useState({});
  const [error, setError] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  const tersedia = (daftarMenu ?? []).filter((m) => m.stok > 0);

  const ubahJumlah = (menu, delta) => {
    const baru = Math.min(menu.stok, Math.max(0, (jumlah[menu.id] ?? 0) + delta));
    setJumlah({ ...jumlah, [menu.id]: baru });
  };

  const items = tersedia
    .filter((m) => jumlah[m.id] > 0)
    .map((m) => ({ menuId: m.id, jumlah: jumlah[m.id], harga: m.harga }));
  const total = items.reduce((sum, i) => sum + i.harga * i.jumlah, 0);

  const simpan = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      setError("Pilih minimal satu menu");
      return;
    }
    setError("");
    setMenyimpan(true);
    try {
      const pesanan = await api.post("/pesanan", {
        namaPelanggan,
        metodePembayaran,
        catatan: catatan || undefined,
        items: items.map(({ menuId, jumlah: qty }) => ({ menuId, jumlah: qty })),
      });
      onTersimpan(pesanan);
    } catch (err) {
      setError(err.message);
      setMenyimpan(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={simpan}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-2xl font-bold text-gray-900">Buat Pesanan</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="text-2xl text-gray-500 hover:text-gray-900">
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <Alert className="mb-4">{error || errorMenu}</Alert>

          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="namaPelanggan" className={labelClass}>
                NAMA PELANGGAN
              </label>
              <input
                id="namaPelanggan"
                value={namaPelanggan}
                onChange={(e) => setNamaPelanggan(e.target.value)}
                required
                maxLength={100}
                placeholder="Contoh: Budi"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="metode" className={labelClass}>
                METODE PEMBAYARAN
              </label>
              <select
                id="metode"
                value={metodePembayaran}
                onChange={(e) => setMetodePembayaran(e.target.value)}
                className={inputClass}
              >
                <option value="Tunai">Tunai</option>
                <option value="QRIS">QRIS</option>
              </select>
            </div>
          </div>

          <p className={labelClass}>PILIH MENU</p>
          {memuat ? (
            <Spinner teks="Memuat menu..." />
          ) : tersedia.length === 0 ? (
            <p className="rounded-md bg-gray-50 p-4 text-sm text-gray-500">Belum ada menu dengan stok tersedia.</p>
          ) : (
            <ul className="mb-4 divide-y divide-gray-100 rounded-md border border-gray-200">
              {tersedia.map((menu) => (
                <li key={menu.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900">{menu.nama}</p>
                    <p className="text-xs text-gray-500">
                      {formatRupiah(menu.harga)} · stok {menu.stok}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Kurangi ${menu.nama}`}
                      onClick={() => ubahJumlah(menu, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      <ion-icon name="remove-outline" />
                    </button>
                    <span className="w-6 text-center font-semibold">{jumlah[menu.id] ?? 0}</span>
                    <button
                      type="button"
                      aria-label={`Tambah ${menu.nama}`}
                      onClick={() => ubahJumlah(menu, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-md bg-[#2186ff] text-white hover:bg-[#086bdc]"
                    >
                      <ion-icon name="add-outline" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <label htmlFor="catatan" className={labelClass}>
            CATATAN DAPUR (OPSIONAL)
          </label>
          <textarea
            id="catatan"
            rows="2"
            maxLength={300}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Contoh: Sambal dipisah"
            className={inputClass}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4">
          <p className="text-sm text-gray-600">
            Total: <span className="text-xl font-bold text-gray-900">{formatRupiah(total)}</span>
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={menyimpan}>
              {menyimpan ? "Menyimpan..." : "Simpan Pesanan"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PesananForm;
