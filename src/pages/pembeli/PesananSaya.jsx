
import { Link } from "react-router-dom";
import StatusBadge from "../../components/common/StatusBadge";
import { useStore } from "../../context/Store";
import { rupiah, tanggal } from "../../utils/format";

export default function PesananSaya({ riwayat = false }) {
  const { db, pengguna, aksi } = useStore();

  const akhir = (s) => s === "selesai" || s === "dibatalkan";

  const daftar = db.pesanan
    .filter(
      (o) =>
        Number(o.pembeliId) === Number(pengguna.id) &&
        akhir(o.status) === riwayat
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">
        {riwayat ? "Riwayat Pembelian" : "Pesanan Saya"}
      </h1>

      <p className="mb-2.5 text-[0.9rem] text-gray-500">
        <Link
          to={riwayat ? "/pesanan" : "/riwayat"}
          className="font-semibold text-[#0f766e] hover:underline"
        >
          {riwayat ? "← Pesanan aktif" : "Lihat riwayat pembelian →"}
        </Link>
      </p>

      {daftar.length === 0 && (
        <p className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
          {riwayat
            ? "Belum ada riwayat pesanan."
            : "Belum ada pesanan aktif."}
        </p>
      )}

      {daftar.map((o) => {
        const alamatRapi = (o.alamat || "")
          .split(", ")
          .filter(
            (bagian, index, semua) =>
              semua.findIndex(
                (x) => x.toLowerCase() === bagian.toLowerCase()
              ) === index
          )
          .join(", ");

        return (
          <div
            key={o.id}
            className="mb-3.5 flex flex-col gap-1.5 overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <strong className="text-gray-800">
                {
                  db.akun.find(
                    (a) => Number(a.id) === Number(o.penjualId)
                  )?.namaToko
                }
              </strong>

              <StatusBadge status={o.status} />
            </div>

            <p className="text-[0.9rem] text-gray-500">
              {tanggal(o.tanggal)} · No. {String(o.id).slice(-6)}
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

            <p className="text-[0.9rem] text-gray-500">
              Dikirim ke: {alamatRapi}
            </p>

            {o.alasan && (
              <p className="my-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[0.92rem] text-red-700">
                Dibatalkan: {o.alasan}
                {o.dikembalikan ? " (dana dikembalikan)" : ""}
              </p>
            )}

            <div className="mt-1 flex flex-wrap items-center gap-2">
              {o.status === "menunggu_pembayaran" && (
                <Link
                  to={`/pembayaran/${o.id}`}
                  className="inline-block rounded-lg border border-transparent bg-[#0f766e] px-3 py-[5px] text-center text-[0.85rem] font-semibold text-white no-underline hover:bg-[#115e59]"
                >
                  Bayar
                </Link>
              )}

              {o.status === "dalam_pengiriman" && (
                <button
                  type="button"
                  onClick={() => aksi.selesai(o.id)}
                  className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-3 py-[5px] text-center text-[0.85rem] font-semibold text-white hover:bg-[#115e59]"
                >
                  Pesanan Diterima
                </button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
