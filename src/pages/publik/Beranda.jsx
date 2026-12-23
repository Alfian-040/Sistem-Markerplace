import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Avatar from "../../components/common/Avatar";
import ProductCard from "../../components/produk/ProductCard";
import { useStore } from "../../context/Store";

export default function Beranda() {
  const { db, pengguna, keranjang, aksi } = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const kata = (params.get("q") ?? "").trim().toLowerCase();
  const kat = params.get("kat") ?? "Semua";

  const penjualAktif = db.akun.filter(
    (a) => a.peran === "penjual" && a.status === "aktif",
  );

  const tokoHasil = kata
    ? penjualAktif.filter((t) =>
        (t.namaToko ?? "").toLowerCase().includes(kata),
      )
    : [];

  const cariPenjual = (id) =>
    penjualAktif.find((a) => a.id === id);

  const hasil = db.produk.filter((p) => {
    const toko = cariPenjual(p.penjualId);

    if (!toko) return false;

    const cocokKategori = kat === "Semua" || p.kategori === kat;
    const cocokProduk = (p.nama ?? "").toLowerCase().includes(kata);
    const cocokToko = (toko.namaToko ?? "").toLowerCase().includes(kata);
    const cocokKategoriCari = (p.kategori ?? "").toLowerCase().includes(kata);

    return (
      cocokKategori &&
      (cocokProduk || cocokToko || cocokKategoriCari)
    );
  });

  const tambah = (p) =>
    pengguna ? aksi.tambahKeranjang(p) : navigate("/masuk");

  const jumlah = (id) =>
    keranjang.find((k) => k.produkId === id)?.jumlah ?? 0;

  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
      {tokoHasil.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-bold text-gray-800">
            Toko ditemukan ({tokoHasil.length})
          </h2>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
            {tokoHasil.map((toko) => (
              <Link
                key={toko.id}
                to={`/toko/${toko.id}`}
                className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 text-gray-800 no-underline transition hover:border-[#0f766e] hover:shadow-md"
              >
                <Avatar
                  foto={toko.fotoToko ?? toko.foto}
                  size={64}
                  nama={toko.namaToko}
                />

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-bold text-gray-800">
                    {toko.namaToko}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                    {toko.deskripsi || "Kunjungi toko untuk melihat produk."}
                  </p>
                  <span className="mt-2 inline-block text-sm font-semibold text-[#0f766e]">
                    Kunjungi Toko →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <h2 className="mb-4 text-xl font-bold text-gray-800">
        {kata ? "Produk ditemukan" : "Semua Produk"}
      </h2>

      <p className="mb-4 text-gray-500">
        {hasil.length} produk ditemukan
      </p>

      {hasil.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
          {hasil.map((p) => (
            <ProductCard
              key={p.id}
              produk={p}
              toko={cariPenjual(p.penjualId)?.namaToko}
              jumlahDiKeranjang={jumlah(p.id)}
              onTambah={tambah}
              nonaktif={!!pengguna && pengguna.peran !== "pembeli"}
            />
          ))}
        </div>
      ) : tokoHasil.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
          <p>
            Tidak ada produk atau toko yang cocok. Coba kata kunci atau kategori lain.
          </p>
        </div>
      ) : (
        <p className="text-gray-500">
          Belum ada produk yang cocok dengan pencarian ini.
        </p>
      )}
    </section>
  );
}
