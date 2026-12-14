import { useState } from "react";
import Button from "../Atoms/Button";
import Alert from "../Atoms/Alert";
import { api } from "../../lib/api";

const KATEGORI_MENU = ["Makanan Utama", "Minuman", "Camilan", "Bahan Baku"];

const formKosong = {
  nama: "",
  kategori: "Makanan Utama",
  harga: "",
  deskripsi: "",
  stok: "",
  stokAwal: "",
};

const inputClass =
  "w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600";

const labelClass = "mb-2 block text-[11px] font-bold tracking-wide text-gray-900";

const MenuForm = ({ menuAwal, onSimpan, onHapus, onClose }) => {
  const isEdit = menuAwal !== null;

  const [form, setForm] = useState(() =>
    isEdit ? { ...menuAwal, deskripsi: menuAwal.deskripsi ?? "" } : formKosong,
  );
  const [error, setError] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [membuatDeskripsi, setMembuatDeskripsi] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const buatDeskripsiAI = async () => {
    if (!form.nama.trim()) {
      setError("Isi nama menu dulu sebelum membuat deskripsi dengan AI");
      return;
    }
    setError("");
    setMembuatDeskripsi(true);
    try {
      const { deskripsi } = await api.post("/ai/deskripsi-menu", {
        nama: form.nama,
        kategori: form.kategori,
        harga: form.harga === "" ? undefined : Number(form.harga),
      });
      setForm((lama) => ({ ...lama, deskripsi }));
    } catch (err) {
      setError(err.message);
    } finally {
      setMembuatDeskripsi(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMenyimpan(true);

    const data = {
      nama: form.nama,
      kategori: form.kategori,
      harga: Number(form.harga),
      deskripsi: form.deskripsi,
      stokAwal: Number(form.stokAwal),
    };
    if (isEdit) data.stok = Number(form.stok);

    try {
      await onSimpan(data);
      onClose();
    } catch (err) {
      setError(err.message);
      setMenyimpan(false);
    }
  };

  const hapus = async () => {
    if (!window.confirm(`Hapus menu "${menuAwal.nama}"? Riwayat transaksi tetap tersimpan.`)) return;
    setError("");
    setMenyimpan(true);
    try {
      await onHapus(menuAwal.id);
      onClose();
    } catch (err) {
      setError(err.message);
      setMenyimpan(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-200 bg-white p-6"
      >
        <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-2xl font-bold text-gray-900">{isEdit ? "Edit Menu" : "Tambah Menu"}</h2>

          <button type="button" onClick={onClose} aria-label="Tutup" className="text-2xl text-gray-500 hover:text-gray-900">
            ×
          </button>
        </div>

        <Alert className="mb-4">{error}</Alert>

        <div className="mb-4">
          <label htmlFor="nama" className={labelClass}>
            NAMA MENU
          </label>
          <input
            type="text"
            id="nama"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Contoh: Nasi Uduk Komplit"
            required
            maxLength={100}
            className={inputClass}
          />
        </div>

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kategori" className={labelClass}>
              KATEGORI
            </label>
            <select id="kategori" name="kategori" value={form.kategori} onChange={handleChange} className={inputClass}>
              {KATEGORI_MENU.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="harga" className={labelClass}>
              HARGA PER PORSI (RP)
            </label>
            <input
              type="number"
              id="harga"
              name="harga"
              value={form.harga}
              onChange={handleChange}
              placeholder="15000"
              min="0"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="deskripsi" className="block text-[11px] font-bold tracking-wide text-gray-900">
              DESKRIPSI
            </label>
            <button
              type="button"
              onClick={buatDeskripsiAI}
              disabled={membuatDeskripsi}
              className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2186ff] hover:bg-blue-100 disabled:opacity-60"
            >
              <ion-icon name="sparkles-outline" />
              {membuatDeskripsi ? "Membuat..." : "Buat dengan AI"}
            </button>
          </div>
          <textarea
            id="deskripsi"
            name="deskripsi"
            rows="3"
            maxLength={500}
            value={form.deskripsi}
            onChange={handleChange}
            placeholder="Contoh: Nasi uduk dengan ayam goreng, telur, dan sambal kacang."
            required
            className={inputClass}
          />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {isEdit && (
            <div>
              <label htmlFor="stok" className={labelClass}>
                PORSI TERSISA
              </label>
              <input
                type="number"
                id="stok"
                name="stok"
                value={form.stok}
                onChange={handleChange}
                min="0"
                required
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label htmlFor="stokAwal" className={labelClass}>
              STOK AWAL
            </label>
            <input
              type="number"
              id="stokAwal"
              name="stokAwal"
              value={form.stokAwal}
              onChange={handleChange}
              placeholder="10"
              min="0"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-gray-100 pt-5">
          {isEdit ? (
            <Button variant="danger" onClick={hapus} disabled={menyimpan}>
              <ion-icon name="trash-outline" />
              Hapus
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={menyimpan}>
              {menyimpan ? "Menyimpan..." : isEdit ? "Simpan" : "Tambah"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default MenuForm;
