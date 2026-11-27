import { useState } from "react";
import StatusBadge from "../../components/common/StatusBadge";
import { useStore } from "../../context/Store";
import { rupiah, tanggal } from "../../utils/format";

export default function KelolaPesanan() {
  const { db, pengguna, aksi } = useStore();
  const [resi, setResi] = useState({});
  const daftar = db.pesanan
    .filter(
      (o) =>
        o.penjualId === pengguna.id &&
        ["menunggu_konfirmasi", "diproses", "dalam_pengiriman"].includes(o.status),
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const tolak = (id) => {
    const alasan = window.prompt("Alasan menolak pesanan:");
    if (alasan && alasan.trim()) aksi.tolak(id, alasan.trim());
  };

  const kirim = (id) => {
    if (!(resi[id] || "").trim()) return window.alert("Isi nomor resi atau info kurir.");
    aksi.kirim(id, resi[id].trim());
  };

  return (
    <>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Pesanan Masuk</h1>
      {daftar.length === 0 && (
        <p className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
          Tidak ada pesanan yang perlu diproses.
        </p>
      )}
      {daftar.map((o) => (
        <div
          key={o.id}
          className="mb-3.5 flex flex-col gap-1.5 overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <strong className="text-gray-800">
              {db.akun.find((a) => a.id === o.pembeliId)?.nama}
            </strong>
            <StatusBadge status={o.status} />
          </div>
          <p className="text-[0.9rem] text-gray-500">
            {tanggal(o.tanggal)} · No. {String(o.id).slice(-6)} ·{" "}
            {o.dibayar ? "Sudah dibayar" : "Belum dibayar"}
          </p>
          <ul className="my-1 list-disc pl-5 text-sm text-gray-800">
            {o.items.map((i) => (
              <li key={i.produkId}>
                {i.nama} x{i.jumlah} — {rupiah(i.harga * i.jumlah)}
              </li>
            ))}
          </ul>
          <p className="text-gray-800">
            <strong>Total {rupiah(o.total)}</strong>
          </p>
          <p className="text-[0.9rem] text-gray-500">Alamat: {o.alamat}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {o.status === "menunggu_konfirmasi" && (
              <>
                <button
                  type="button"
                  onClick={() => aksi.terima(o.id)}
                  className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-3 py-[5px] text-[0.85rem] font-semibold text-white hover:bg-[#115e59]"
                >
                  Terima Pesanan
                </button>
                <button
                  type="button"
                  onClick={() => tolak(o.id)}
                  className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
                >
                  Tolak Pesanan
                </button>
              </>
            )}
            {o.status === "diproses" && (
              <>
                <input
                  placeholder="Nomor resi / info kurir"
                  value={resi[o.id] || ""}
                  onChange={(e) => setResi((r) => ({ ...r, [o.id]: e.target.value }))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[0.85rem] text-gray-800 outline-none focus:border-[#0f766e]"
                />
                <button
                  type="button"
                  onClick={() => kirim(o.id)}
                  className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-3 py-[5px] text-[0.85rem] font-semibold text-white hover:bg-[#115e59]"
                >
                  Kirim Pesanan
                </button>
              </>
            )}
            {o.status === "dalam_pengiriman" && (
              <span className="text-sm text-gray-800">
                Resi: <strong>{o.resi}</strong> (menunggu konfirmasi pembeli)
              </span>
            )}
          </div>
        </div>
      ))}
    </>
  );
}