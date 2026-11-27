import { Link } from "react-router-dom";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";
import { rupiah } from "../../utils/format";

export default function Keranjang() {
  const { keranjang, aksi } = useStore();
  const total = keranjang.reduce((t, i) => t + i.produk.harga * i.jumlah, 0);
  const rows = keranjang.map(({ produk: p, jumlah }) => [
    p.nama,
    rupiah(p.harga),
    <span className="inline-flex items-center gap-2.5" key="q">
      <button
        type="button"
        disabled={jumlah <= 1}
        onClick={() => aksi.ubahJumlah(p.id, jumlah - 1)}
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        −
      </button>
      {jumlah}
      <button
        type="button"
        disabled={jumlah >= p.stok}
        onClick={() => aksi.ubahJumlah(p.id, jumlah + 1)}
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        +
      </button>
    </span>,
    rupiah(p.harga * jumlah),
    <button
      key="h"
      type="button"
      onClick={() => aksi.hapusKeranjang(p.id)}
      className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
    >
      Hapus
    </button>,
  ]);

  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Keranjang</h1>
      <Tabel
        heads={["Produk", "Harga", "Jumlah", "Subtotal", "Aksi"]}
        rows={rows}
        kosong="Keranjang masih kosong."
      />
      {keranjang.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          <strong className="text-lg text-gray-800">Total: {rupiah(total)}</strong>
          <Link
            to="/checkout"
            className="inline-block rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] text-center font-semibold text-white no-underline hover:bg-[#115e59]"
          >
            Checkout
          </Link>
        </div>
      )}
    </section>
  );
}