import { Link, useNavigate, useParams } from "react-router-dom";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";
import { rupiah } from "../../utils/format";

export default function Pembayaran() {
  const { ids } = useParams();
  const { db, pengguna, aksi } = useStore();
  const navigate = useNavigate();
  const daftar = db.pesanan.filter(
    (o) => ids.split(",").map(Number).includes(o.id) && o.pembeliId === pengguna.id,
  );
  const belum = daftar.filter((o) => o.status === "menunggu_pembayaran");
  const total = belum.reduce((t, o) => t + o.total, 0);


  const bayar = async () => {
    for (const o of belum) {
      const hasil = await aksi.bayar(o.id);

      if (hasil?.pesan) {
        return;
      }
    }

    navigate("/pesanan");
  };


  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Pembayaran</h1>
      <Tabel
        heads={["Toko", "Rincian", "Total"]}
        rows={belum.map((o) => [
          db.akun.find((a) => a.id === o.penjualId)?.namaToko,
          o.items.map((i) => `${i.nama} x${i.jumlah}`).join(", "),
          rupiah(o.total),
        ])}
        kosong="Tidak ada tagihan yang perlu dibayar."
      />
      {belum.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          <strong className="text-lg text-gray-800">Total tagihan: {rupiah(total)}</strong>
          <button
            type="button"
            onClick={bayar}
            className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
          >
            Konfirmasi pembayaran
          </button>
        </div>
      ) : (
        <p>
          <Link to="/pesanan" className="font-semibold text-[#0f766e] hover:underline">
            Lihat pesanan saya
          </Link>
        </p>
      )}
      <p className="mt-1 mb-2.5 text-[0.9rem] text-gray-500">
        Pembayaran disimulasikan: tombol konfirmasi dianggap pembayaran berhasil.
      </p>
    </section>
  );
}