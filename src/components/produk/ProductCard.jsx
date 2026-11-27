import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../../context/Store";
import { rupiah } from "../../utils/format";

const inisial = (nama) =>
  nama
    .split(" ")
    .slice(0, 2)
    .map((k) => k[0])
    .join("");

const WARNA_TILE = {
  makanan: "bg-amber-200 text-amber-950",
  fashion: "bg-pink-200 text-pink-900",
  kerajinan: "bg-green-200 text-green-950",
  kecantikan: "bg-violet-200 text-violet-950",
};

export default function ProductCard({
  produk,
  toko,
  jumlahDiKeranjang,
  onTambah,
  nonaktif,
  linkToko = true,
}) {
  const { id, nama, kategori, harga, stok, penjualId, foto } = produk;
  const { pengguna } = useStore();
  const navigate = useNavigate();
  const habis = stok === 0;
  const maksimal = !habis && jumlahDiKeranjang >= stok;

  // Beli Sekarang: langsung ke Checkout dengan 1 produk ini, keranjang tidak berubah
  const beliSekarang = () =>
    pengguna ? navigate(`/checkout?beli=${id}&jumlah=1`) : navigate("/masuk");

  const kelasTile =
    WARNA_TILE[(kategori || "").toLowerCase()] || "bg-gray-200 text-gray-700";

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      <Link to={`/produk/${id}`} tabIndex={-1} aria-hidden="true">
        {foto?.[0] ? (
          <img
            className="block h-[140px] w-full bg-gray-200 object-cover"
            src={foto[0]}
            alt=""
          />
        ) : (
          <div
            className={`grid h-[140px] place-items-center text-[2.2rem] font-bold ${kelasTile}`}
          >
            {inisial(nama)}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-[0.78rem] text-gray-500">{kategori}</span>
        <h3 className="text-[1.02rem] font-semibold text-gray-800">
          <Link
            to={`/produk/${id}`}
            className="text-inherit no-underline hover:underline"
          >
            {nama}
          </Link>
        </h3>
        <p className="text-[0.9rem] text-gray-500">
          {linkToko ? (
            <Link
              to={`/toko/${penjualId}`}
              className="text-inherit no-underline hover:text-[#0f766e] hover:underline"
            >
              {toko}
            </Link>
          ) : (
            toko
          )}
        </p>
        <p className="mt-1.5 text-[1.15rem] font-bold text-gray-800">
          {rupiah(harga)}
        </p>
        <p
          className={`mb-3 text-[0.85rem] ${
            habis ? "font-medium text-red-700" : "text-gray-500"
          }`}
        >
          {habis ? "Stok habis" : `Stok ${stok}`}
        </p>

        <div className="mt-auto flex gap-2">
          <button
            type="button"
            disabled={habis || maksimal || nonaktif}
            onClick={() => onTambah(produk)}
            title={
              maksimal
                ? "Jumlah di keranjang sudah mencapai stok"
                : "Tambah ke keranjang"
            }
            className="flex-1 cursor-pointer whitespace-nowrap rounded-lg border border-[#0f766e] bg-white px-1.5 py-[9px] text-[0.85rem] font-semibold text-[#0f766e] hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {habis ? "Stok habis" : maksimal ? "Maks. stok" : "+ Keranjang"}
          </button>
          <button
            type="button"
            disabled={habis || nonaktif}
            onClick={beliSekarang}
            className="flex-1 cursor-pointer whitespace-nowrap rounded-lg border border-transparent bg-[#0f766e] px-1.5 py-[9px] text-center text-[0.85rem] font-semibold text-white hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Beli Sekarang
          </button>
        </div>
      </div>
    </article>
  );
}