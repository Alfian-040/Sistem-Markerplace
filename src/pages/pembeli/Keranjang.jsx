import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../../context/Store";
import { rupiah } from "../../utils/format";

const inisial = (nama = "") =>
  nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join("")
    .toUpperCase() || "TK";

export default function Keranjang() {
  const { db, keranjang, aksi } = useStore();
  const navigate = useNavigate();
  const [terpilih, setTerpilih] = useState([]);

  useEffect(() => {
    const validIds = new Set(keranjang.map((item) => item.produk.id));
    setTerpilih((prev) => prev.filter((id) => validIds.has(id)));
  }, [keranjang]);

  const grupToko = useMemo(() => {
    const map = new Map();
    for (const item of keranjang) {
      const p = item.produk;
      const penjualId = p.penjualId ?? "toko-umum";
      const penjual = db?.akun?.find((a) => a.id === penjualId);
      const namaToko =
        p.namaToko ||
        penjual?.namaToko ||
        penjual?.nama ||
        "Toko UMKM";

      if (!map.has(penjualId)) {
        map.set(penjualId, {
          penjualId,
          namaToko,
          items: [],
        });
      }
      map.get(penjualId).items.push(item);
    }
    return [...map.values()];
  }, [keranjang, db]);

  const semuaId = keranjang.map((item) => item.produk.id);
  const semuaTerpilih =
    semuaId.length > 0 && semuaId.every((id) => terpilih.includes(id));

  const toggleItem = (id) => {
    setTerpilih((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleToko = (items) => {
    const idsToko = items.map((i) => i.produk.id);
    const semuaTokoAktif = idsToko.every((id) => terpilih.includes(id));
    setTerpilih((prev) =>
      semuaTokoAktif
        ? prev.filter((id) => !idsToko.includes(id))
        : [...new Set([...prev, ...idsToko])],
    );
  };

  const toggleSemua = () => {
    setTerpilih(semuaTerpilih ? [] : semuaId);
  };

  const hapusTerpilih = () => {
    if (!terpilih.length) return;
    if (window.confirm(`Hapus ${terpilih.length} produk terpilih dari keranjang?`)) {
      for (const id of terpilih) {
        aksi.hapusKeranjang(id);
      }
      setTerpilih([]);
    }
  };

  const itemTerpilih = keranjang.filter((item) =>
    terpilih.includes(item.produk.id),
  );
  const jumlahProdukTerpilih = itemTerpilih.reduce(
    (sum, i) => sum + i.jumlah,
    0,
  );
  const totalHargaTerpilih = itemTerpilih.reduce(
    (sum, i) => sum + i.produk.harga * i.jumlah,
    0,
  );

  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-6 pb-28">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-[1.6rem] font-bold text-[#1f2937]">
          Keranjang Belanja
        </h1>
        <span className="text-sm text-[#6b7280]">
          {keranjang.length} jenis produk di keranjang
        </span>
      </div>

      {keranjang.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#e5e7eb] bg-white px-6 py-12 text-center">
          <p className="mb-4 text-[#6b7280]">Keranjang masih kosong.</p>
          <Link
            to="/"
            className="inline-block rounded-lg bg-[#0f766e] px-4 py-2.5 text-sm font-semibold text-white no-underline hover:bg-[#115e59]"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-3.5 hidden grid-cols-[2.6fr_1fr_1.15fr_1fr_0.75fr] items-center gap-3 rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-xs font-bold tracking-wider text-[#6b7280] uppercase md:grid">
            <label className="inline-flex cursor-pointer items-center gap-3 text-[#1f2937]">
              <input
                type="checkbox"
                checked={semuaTerpilih}
                onChange={toggleSemua}
                className="h-4 w-4 cursor-pointer accent-[#0f766e]"
              />
              <span>Produk</span>
            </label>
            <span className="text-center">Harga Satuan</span>
            <span className="text-center">Kuantitas</span>
            <span className="text-center">Total Harga</span>
            <span className="text-center">Aksi</span>
          </div>

          <div className="flex flex-col gap-3.5">
            {grupToko.map((toko) => {
              const idsToko = toko.items.map((i) => i.produk.id);
              const tokoCentang =
                idsToko.length > 0 &&
                idsToko.every((id) => terpilih.includes(id));

              return (
                <div
                  key={toko.penjualId}
                  className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#e5e7eb] bg-[#f8fafc] px-4 py-3">
                    <label className="inline-flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={tokoCentang}
                        onChange={() => toggleToko(toko.items)}
                        className="h-4 w-4 cursor-pointer accent-[#0f766e]"
                      />
                      <span className="rounded bg-[#0f766e] px-1.5 py-0.5 text-[11px] font-bold text-white">
                        Toko
                      </span>
                      <span className="text-sm font-bold text-[#1f2937]">
                        {toko.namaToko}
                      </span>
                    </label>
                  </div>

                  <div className="divide-y divide-[#e5e7eb]">
                    {toko.items.map(({ produk: p, jumlah }) => {
                      const isChecked = terpilih.includes(p.id);
                      const subtotal = p.harga * jumlah;

                      return (
                        <div
                          key={p.id}
                          className="grid grid-cols-1 items-center gap-3 px-4 py-4 md:grid-cols-[2.6fr_1fr_1.15fr_1fr_0.75fr]"
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleItem(p.id)}
                              aria-label={`Pilih ${p.nama}`}
                              className="mt-6 h-4 w-4 shrink-0 cursor-pointer accent-[#0f766e]"
                            />

                            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#e5e7eb] bg-[#f1f5f9] text-xs font-bold text-[#475569]">
                              {p.foto?.[0] ? (
                                <img
                                  src={p.foto[0]}
                                  alt={p.nama}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                inisial(p.nama)
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/produk/${p.id}`}
                                className="line-clamp-2 text-sm font-semibold text-[#1f2937] no-underline hover:text-[#0f766e]"
                              >
                                {p.nama}
                              </Link>
                              <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-[#6b7280]">
                                {p.kategori && (
                                  <span className="rounded bg-[#f1f5f9] px-2 py-0.5">
                                    {p.kategori}
                                  </span>
                                )}
                                {p.kondisi && (
                                  <span className="rounded bg-[#f1f5f9] px-2 py-0.5">
                                    {p.kondisi}
                                  </span>
                                )}
                                <span>Stok: {p.stok}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-sm md:justify-center">
                            <span className="text-xs text-[#6b7280] md:hidden">
                              Harga Satuan
                            </span>
                            <span className="font-medium text-[#1f2937]">
                              {rupiah(p.harga)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between md:justify-center">
                            <span className="text-xs text-[#6b7280] md:hidden">
                              Kuantitas
                            </span>
                            <div className="inline-flex items-center rounded-lg border border-[#cbd5e1] bg-white">
                              <button
                                type="button"
                                disabled={jumlah <= 1}
                                onClick={() => aksi.ubahJumlah(p.id, jumlah - 1)}
                                className="cursor-pointer px-2.5 py-1 text-sm font-semibold text-[#1f2937] hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                −
                              </button>
                              <span className="min-w-8 px-2 text-center text-sm font-semibold text-[#1f2937]">
                                {jumlah}
                              </span>
                              <button
                                type="button"
                                disabled={jumlah >= p.stok}
                                onClick={() => aksi.ubahJumlah(p.id, jumlah + 1)}
                                className="cursor-pointer px-2.5 py-1 text-sm font-semibold text-[#1f2937] hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-sm md:justify-center">
                            <span className="text-xs text-[#6b7280] md:hidden">
                              Total Harga
                            </span>
                            <span className="font-bold text-[#0f766e]">
                              {rupiah(subtotal)}
                            </span>
                          </div>

                          <div className="flex items-center justify-end md:justify-center">
                            <button
                              type="button"
                              onClick={() => aksi.hapusKeranjang(p.id)}
                              className="cursor-pointer rounded-lg border border-transparent px-2.5 py-1 text-xs font-semibold text-[#6b7280] hover:bg-red-50 hover:text-red-700"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="sticky bottom-3 z-20 mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e5e7eb] bg-white px-5 py-3.5 shadow-md">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#1f2937]">
                <input
                  type="checkbox"
                  checked={semuaTerpilih}
                  onChange={toggleSemua}
                  className="h-4 w-4 cursor-pointer accent-[#0f766e]"
                />
                <span>Pilih Semua ({keranjang.length})</span>
              </label>

              <button
                type="button"
                disabled={terpilih.length === 0}
                onClick={hapusTerpilih}
                className="cursor-pointer rounded-lg border border-transparent px-2.5 py-1 text-sm font-semibold text-[#6b7280] hover:bg-gray-100 hover:text-[#1f2937] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Hapus
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-[#6b7280]">
                  Total ({jumlahProdukTerpilih} produk):
                </div>
                <div className="text-lg font-bold text-[#0f766e]">
                  {rupiah(totalHargaTerpilih)}
                </div>
              </div>

              <button
                type="button"
                disabled={itemTerpilih.length === 0}
                onClick={() =>
                  navigate("/checkout", {
                    state: { selectedProductIds: terpilih },
                  })
                }
                className="cursor-pointer rounded-lg bg-[#0f766e] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
