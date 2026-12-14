import { useState } from "react";
import { api } from "../../lib/api";
import { formatJam } from "../../lib/format";
import Button from "../Atoms/Button";

const InsightAI = () => {
  const [hasil, setHasil] = useState(null);
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState("");

  const buat = async (segarkan = false) => {
    setMemuat(true);
    setError("");
    try {
      setHasil(await api.get("/ai/insight-penjualan", { segarkan }));
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  };

  return (
    <section className="mb-10 rounded-lg border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2186ff] text-white">
            <ion-icon name="sparkles-outline" className="text-2xl" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-[#2186ff]">ANALISIS AI</p>
            <h2 className="text-lg font-bold text-gray-900">Insight Penjualan & Stok</h2>
            <p className="text-sm text-gray-600">Ringkasan kondisi warung dan saran yang bisa dilakukan hari ini.</p>
          </div>
        </div>

        <Button
          onClick={() => buat(Boolean(hasil))}
          disabled={memuat}
          variant={hasil ? "outline" : "primary"}
          className="shrink-0"
        >
          <ion-icon name={hasil ? "refresh-outline" : "sparkles-outline"} />
          {memuat ? "Menganalisis..." : hasil ? "Analisis Ulang" : "Buat Insight"}
        </Button>
      </div>

      {error && <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {hasil && (
        <div className="mt-5 rounded-md border border-gray-200 bg-white p-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-800">{hasil.insight}</p>
          <p className="mt-3 text-xs text-gray-500">
            Dibuat pukul {formatJam(hasil.dibuatPada)} WIB{hasil.dariCache ? " · dari cache" : ""} · dihasilkan AI, periksa kembali
            sebelum mengambil keputusan.
          </p>
        </div>
      )}
    </section>
  );
};

export default InsightAI;
