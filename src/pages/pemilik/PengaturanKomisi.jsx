import { useEffect, useState } from "react";
import { useStore } from "../../context/Store";
import { rupiah } from "../../utils/format";
import { KOMISI_AWAL, hitungKomisi } from "../../utils/komisi";

const CONTOH = 100000;

export default function PengaturanKomisi() {
  const { db, aksi } = useStore();
  const saatIni = db.pengaturan?.komisi ?? KOMISI_AWAL;
  const [nilai, setNilai] = useState(String(saatIni));

  useEffect(() => {
    setNilai(String(saatIni));
  }, [saatIni]);

  const [err, setErr] = useState("");
  const [pesan, setPesan] = useState("");

  const angka = Number(nilai);
  const valid =
    nilai.trim() !== "" && Number.isFinite(angka) && angka >= 0 && angka <= 100;
  const komisiContoh = valid ? hitungKomisi(CONTOH, angka) : 0;

  const simpan = async (e) => {
    e.preventDefault();
    const r = await aksi.ubahKomisi(nilai);
    if (r.pesan) {
      setPesan("");
      return setErr(r.pesan);
    }
    setErr("");
    setPesan("Persentase komisi berhasil disimpan.");
  };

  return (
    <>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Pengaturan Komisi</h1>
      <p className="mb-2.5 text-[0.9rem] text-gray-500">
        Persentase komisi disimpan saat checkout. Perubahan pengaturan hanya berlaku untuk
        pesanan baru setelah perubahan disimpan. Pesanan sebelumnya tetap menggunakan persentase
        yang tersimpan saat checkout.
      </p>

      <form
        onSubmit={simpan}
        noValidate
        className="mb-3.5 flex max-w-[420px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
      >
        {err && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[0.92rem] text-red-700"
          >
            {err}
          </p>
        )}
        {pesan && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[0.92rem] text-green-800"
          >
            {pesan}
          </p>
        )}

        <div className="mb-3.5 flex flex-col gap-1.5">
          <label htmlFor="komisi" className="text-[0.92rem] font-semibold text-gray-800">
            Komisi marketplace (%)
          </label>
          <input
            id="komisi"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={nilai}
            onChange={(e) => {
              setNilai(e.target.value);
              setErr("");
              setPesan("");
            }}
            aria-invalid={err ? "true" : "false"}
            className={`rounded-lg border bg-white px-3 py-2 text-gray-800 outline-none ${
              err ? "border-red-600" : "border-slate-300 focus:border-[#0f766e]"
            }`}
          />
          <span className="text-xs text-gray-500">
            Angka 0 sampai 100. Saat ini {saatIni}%.
          </span>
        </div>

        {valid && (
          <p className="mb-3 text-[0.9rem] text-gray-500">
            Contoh: pesanan {rupiah(CONTOH)} → komisi {rupiah(komisiContoh)}, penjual menerima{" "}
            {rupiah(CONTOH - komisiContoh)}.
          </p>
        )}

        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
        >
          Simpan
        </button>
      </form>
    </>
  );
}