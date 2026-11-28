import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Avatar from "../../components/common/Avatar";
import ProductCard from "../../components/produk/ProductCard";
import { useStore } from "../../context/Store";

const LAINNYA = "__lainnya";

export default function Toko() {
  const { id } = useParams();
  const { db, pengguna, keranjang, aksi } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const kat = params.get("kat") ?? "";
  const urut = params.get("urut") ?? "baru";

  const toko = db.akun.find(
    (a) => a.id === Number(id) && a.peran === "penjual" && a.status === "aktif",
  );
  if (!toko) {
    return (
      <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
        <p>
          Toko tidak ditemukan.{" "}
          <Link to="/" className="font-semibold text-[#0f766e] hover:underline">
            Kembali ke Beranda
          </Link>
        </p>
      </section>
    );
  }

  const setParam = (k, v) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    setParams(p, { replace: true });
  };

  const semua = db.produk.filter((p) => p.penjualId === toko.id);
  const daftarKat = toko.kategoriToko || [];
  const tanpaKat = semua.filter(
    (p) => !p.kategoriToko || !daftarKat.includes(p.kategoriToko),
  );
  const jumlahKat = (k) => semua.filter((p) => p.kategoriToko === k).length;

  const kata = q.trim().toLowerCase();
  const hasil = semua
    .filter((p) => {
      if (kat === LAINNYA) return !p.kategoriToko || !daftarKat.includes(p.kategoriToko);
      return !kat || p.kategoriToko === kat;
    })
    .filter((p) => p.nama.toLowerCase().includes(kata))
    .sort((a, b) => {
      if (urut === "termurah") return a.harga - b.harga;
      if (urut === "termahal") return b.harga - a.harga;
      return b.id - a.id;
    });

  const tambah = (p) => (pengguna ? aksi.tambahKeranjang(p) : navigate("/masuk"));
  const jumlah = (pid) => keranjang.find((k) => k.produkId === pid)?.jumlah ?? 0;
  const judulKat = kat === LAINNYA ? "Lainnya" : kat || "Semua Produk";

  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
      <Link to="/" className="font-semibold text-[#0f766e] no-underline hover:underline">
        ← Kembali
      </Link>

      <div className="mt-4 flex flex-col items-start gap-5 overflow-hidden rounded-xl border border-gray-200 bg-white p-5 md:flex-row md:items-center">
        <Avatar foto={toko.fotoToko ?? toko.foto} size={84} nama={toko.namaToko} />
        <div>
          <h1 className="mb-1 text-[1.4rem] font-bold text-gray-800">{toko.namaToko}</h1>
          {toko.deskripsi && <p className="mb-0.5 text-gray-800">{toko.deskripsi}</p>}
          {toko.alamat && <p className="mb-0.5 text-[0.9rem] text-gray-500">{toko.alamat}</p>}
          <div className="mt-2.5 flex flex-wrap gap-5 text-[0.92rem] text-gray-500">
            <span>
              <strong className="text-gray-800">{semua.length}</strong> Produk
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 md:grid-cols-[220px_1fr]">
        <aside
          aria-label="Kategori toko"
          className="flex flex-row flex-wrap gap-0.5 rounded-xl border border-gray-200 bg-white p-3 md:flex-col"
        >
          <p className="w-full px-2 pt-1 pb-2 font-bold text-gray-800">Kategori</p>
          <button
            type="button"
            onClick={() => setParam("kat", "")}
            className={`flex cursor-pointer justify-between gap-2 rounded-lg border-0 px-2.5 py-[9px] text-left ${
              !kat
                ? "bg-[#0f766e] text-white"
                : "bg-transparent text-gray-800 hover:bg-[#f7f8f5]"
            }`}
          >
            Semua Produk{" "}
            <span className={`text-[0.85rem] ${!kat ? "text-teal-100" : "text-gray-500"}`}>
              {semua.length}
            </span>
          </button>
          {daftarKat.map((k) => {
            const aktif = kat === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setParam("kat", k)}
                className={`flex cursor-pointer justify-between gap-2 rounded-lg border-0 px-2.5 py-[9px] text-left ${
                  aktif
                    ? "bg-[#0f766e] text-white"
                    : "bg-transparent text-gray-800 hover:bg-[#f7f8f5]"
                }`}
              >
                {k}{" "}
                <span className={`text-[0.85rem] ${aktif ? "text-teal-100" : "text-gray-500"}`}>
                  {jumlahKat(k)}
                </span>
              </button>
            );
          })}
          {daftarKat.length > 0 && tanpaKat.length > 0 && (
            <button
              type="button"
              onClick={() => setParam("kat", LAINNYA)}
              className={`flex cursor-pointer justify-between gap-2 rounded-lg border-0 px-2.5 py-[9px] text-left ${
                kat === LAINNYA
                  ? "bg-[#0f766e] text-white"
                  : "bg-transparent text-gray-800 hover:bg-[#f7f8f5]"
              }`}
            >
              Lainnya{" "}
              <span
                className={`text-[0.85rem] ${
                  kat === LAINNYA ? "text-teal-100" : "text-gray-500"
                }`}
              >
                {tanpaKat.length}
              </span>
            </button>
          )}
        </aside>

        <div>
          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              placeholder={`Cari di ${toko.namaToko}`}
              aria-label="Cari produk di toko ini"
              value={q}
              onChange={(e) => setParam("q", e.target.value)}
              className="min-w-[200px] flex-1 rounded-[10px] border border-gray-200 bg-white px-4 py-3.5 text-gray-800 outline-none focus:border-[#0f766e]"
            />
            <select
              aria-label="Urutkan produk"
              value={urut}
              onChange={(e) => setParam("urut", e.target.value === "baru" ? "" : e.target.value)}
              className="rounded-[10px] border border-gray-200 bg-white p-3 text-gray-800 outline-none focus:border-[#0f766e]"
            >
              <option value="baru">Terbaru</option>
              <option value="termurah">Harga: terendah</option>
              <option value="termahal">Harga: tertinggi</option>
            </select>
          </div>

          <p className="mt-5 mb-4 text-gray-500">
            {judulKat} · {hasil.length} produk
          </p>

          {hasil.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
              {hasil.map((p) => (
                <ProductCard
                  key={p.id}
                  produk={p}
                  toko={toko.namaToko}
                  linkToko={false}
                  jumlahDiKeranjang={jumlah(p.id)}
                  onTambah={tambah}
                  nonaktif={!!pengguna && pengguna.peran !== "pembeli"}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
              <p>Tidak ada produk yang cocok di toko ini.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}