import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";
import { rupiah } from "../../utils/format";

export default function Checkout() {
  const { db, pengguna, keranjang, aksi } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const alamat = db.alamat.filter((a) => a.pembeliId === pengguna.id);
  const [pilih, setPilih] = useState(alamat[0]?.id ?? null);
  const [metodePembayaran, setMetodePembayaran] = useState("BCA");
  const [pesan, setPesan] = useState("");
  const [memproses, setMemproses] = useState(false);

  const selectedProductIds = Array.isArray(location.state?.selectedProductIds)
    ? location.state.selectedProductIds
    : null;

  const beliId = Number(params.get("beli")) || null;
  const produkLangsung = beliId ? db.produk.find((p) => p.id === beliId) : null;
  const jumlahLangsung = produkLangsung
    ? Math.min(Math.max(Number(params.get("jumlah")) || 1, 1), produkLangsung.stok)
    : 0;

  const items = beliId
    ? produkLangsung && jumlahLangsung > 0
      ? [{ produk: produkLangsung, jumlah: jumlahLangsung }]
      : []
    : selectedProductIds
      ? keranjang.filter((i) => selectedProductIds.includes(i.produk.id))
      : keranjang;

  const total = items.reduce((t, i) => t + i.produk.harga * i.jumlah, 0);

  if (items.length === 0) {
    return (
      <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
        <p className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
          {beliId
            ? "Produk tidak tersedia atau stok habis."
            : selectedProductIds
              ? "Tidak ada produk yang dipilih dari keranjang."
              : "Keranjang kosong."}{" "}
          <Link to={selectedProductIds ? "/keranjang" : "/"} className="font-semibold text-[#0f766e] hover:underline">
            {selectedProductIds ? "Kembali ke keranjang" : "Belanja dulu"}
          </Link>
        </p>
      </section>
    );
  }

  const buat = async () => {
    if (memproses) return;

    if (!pilih) {
      setPesan("Pilih alamat pengiriman terlebih dahulu.");
      return;
    }

    setMemproses(true);
    setPesan("");

    try {
      const langsung = beliId
        ? { produkId: beliId, jumlah: jumlahLangsung }
        : selectedProductIds
          ? {
              items: items.map((i) => ({
                produkId: i.produk.id,
                jumlah: i.jumlah,
              })),
              hapusDariKeranjang: true,
            }
          : undefined;

      const r = await aksi.buatPesanan(
        pilih,
        langsung,
        metodePembayaran
      );

      if (r?.pesan) {
        setPesan(r.pesan);
        return;
      }

      if (!Array.isArray(r?.ids) || r.ids.length === 0) {
        setPesan(
          "Nomor pesanan tidak diterima. Periksa Pesanan Saya sebelum mencoba kembali."
        );
        return;
      }

      if (metodePembayaran === "COD") {
        navigate("/pesanan");
      } else {
        navigate(`/pembayaran/${r.ids.join(",")}`);
      }
    } catch (error) {
      setPesan(error.message || "Gagal membuat pesanan.");
    } finally {
      setMemproses(false);
    }
  };

  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">
        Konfirmasi Pesanan
      </h1>

      {pesan && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[0.92rem] text-red-700"
        >
          {pesan}
        </p>
      )}

      <Tabel
        heads={["Produk", "Jumlah", "Subtotal"]}
        rows={items.map((i) => [
          i.produk.nama,
          i.jumlah,
          rupiah(i.produk.harga * i.jumlah),
        ])}
      />

      <h2 className="mt-[22px] mb-2 text-[1.1rem] font-bold text-gray-800">
        Alamat pengiriman
      </h2>

      {alamat.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
          Belum ada alamat.{" "}
          <Link to="/akun/alamat" className="font-semibold text-[#0f766e] hover:underline">
            Tambah alamat
          </Link>
        </p>
      ) : (
        alamat.map((a) => (
          <label
            key={a.id}
            className="mb-3.5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-white px-[18px] py-4"
          >
            <input
              type="radio"
              name="alamat"
              checked={pilih === a.id}
              onChange={() => setPilih(a.id)}
              className="mt-1 accent-[#0f766e]"
            />
            <span>
              <strong>{a.penerima}</strong> · {a.telepon}
              <br />
              {a.alamat}
            </span>
          </label>
        ))
      )}

      <h2 className="mt-5 mb-2 text-[1.1rem] font-bold text-gray-800">
        Metode pembayaran
      </h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { kode: "BCA", nama: "BCA Virtual Account" },
          { kode: "BNI", nama: "BNI Virtual Account" },
          { kode: "BRI", nama: "BRI Virtual Account" },
          { kode: "COD", nama: "Cash on Delivery (COD)" },
        ].map((metode) => (
          <label
            key={metode.kode}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-4 ${
              metodePembayaran === metode.kode
                ? "border-[#0f766e] ring-1 ring-[#0f766e]"
                : "border-gray-200"
            }`}
          >
            <input
              type="radio"
              name="metodePembayaran"
              value={metode.kode}
              checked={metodePembayaran === metode.kode}
              onChange={() => setMetodePembayaran(metode.kode)}
              className="accent-[#0f766e]"
            />
            <span className="font-semibold text-gray-800">
              {metode.nama}
            </span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 py-5">
        <strong className="text-lg text-gray-800">
          Total: {rupiah(total)}
        </strong>
        <button
          type="button"
          onClick={buat}
          disabled={memproses || alamat.length === 0}
          className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {memproses ? "Membuat Pesanan..." : "Buat Pesanan"}
        </button>
      </div>
    </section>
  );
}
