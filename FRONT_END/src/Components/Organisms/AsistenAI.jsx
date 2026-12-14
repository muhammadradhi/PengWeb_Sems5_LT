import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";

const SARAN = [
  "Menu apa yang stoknya perlu ditambah?",
  "Bagaimana penjualan 7 hari terakhir?",
  "Beri ide promo untuk menu yang kurang laku",
];

const AsistenAI = () => {
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState([]);
  const [input, setInput] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState("");
  const bawahRef = useRef(null);

  useEffect(() => {
    bawahRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [pesan, memuat]);

  const kirim = async (teks) => {
    const pertanyaan = teks.trim();
    if (!pertanyaan || memuat) return;

    const riwayat = pesan.slice(-10);
    setPesan([...pesan, { role: "user", content: pertanyaan }]);
    setInput("");
    setError("");
    setMemuat(true);
    try {
      const { jawaban } = await api.post("/ai/asisten", { pertanyaan, riwayat });
      setPesan((lama) => [...lama, { role: "assistant", content: jawaban }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  };

  if (!terbuka) {
    return (
      <button
        type="button"
        onClick={() => setTerbuka(true)}
        className="fixed bottom-5 right-5 z-[55] flex items-center gap-2 rounded-full bg-[#2186ff] px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-[#086bdc] print:hidden"
      >
        <ion-icon name="sparkles-outline" className="text-lg" />
        Tanya Asisten AI
      </button>
    );
  }

  return (
    <section
      aria-label="Asisten AI"
      className="fixed bottom-5 right-5 z-[55] flex h-[520px] max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl print:hidden"
    >
      <header className="flex items-center justify-between bg-[#2186ff] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <ion-icon name="sparkles-outline" className="text-lg" />
          <div>
            <p className="text-sm font-semibold">Asisten Warung</p>
            <p className="text-[11px] text-blue-100">Didukung AI · jawaban bisa keliru</p>
          </div>
        </div>
        <button type="button" onClick={() => setTerbuka(false)} aria-label="Tutup asisten" className="text-2xl leading-none">
          <ion-icon name="close-outline" />
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4 text-sm">
        {pesan.length === 0 && (
          <div>
            <p className="mb-3 text-gray-600">Halo! Tanyakan apa saja soal menu, stok, atau penjualan warung Anda.</p>
            <div className="flex flex-col gap-2">
              {SARAN.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => kirim(s)}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-left text-gray-700 hover:border-[#2186ff]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {pesan.map((p, i) => (
          <div key={i} className={`flex ${p.role === "user" ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 ${
                p.role === "user" ? "bg-[#2186ff] text-white" : "border border-gray-200 bg-white text-gray-800"
              }`}
            >
              {p.content}
            </p>
          </div>
        ))}

        {memuat && <p className="text-xs text-gray-500">Asisten sedang mengetik...</p>}
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
        <div ref={bawahRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          kirim(input);
        }}
        className="flex gap-2 border-t border-gray-200 p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="Tulis pertanyaan..."
          aria-label="Pertanyaan untuk asisten"
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
        />
        <button
          type="submit"
          disabled={memuat || !input.trim()}
          aria-label="Kirim"
          className="flex h-10 w-10 items-center justify-center rounded-md bg-[#2186ff] text-white disabled:opacity-50"
        >
          <ion-icon name="send-outline" />
        </button>
      </form>
    </section>
  );
};

export default AsistenAI;
