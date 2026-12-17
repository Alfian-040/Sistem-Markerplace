import { useState } from "react";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";

export default function KelolaKategoriToko() {
  const { db, pengguna, aksi } = useStore();
  const daftar = pengguna.kategoriToko || [];
  const [nama, setNama] = useState("");
  const [lama, setLama] = useState(null); // nama yang sedang diubah
  const [err, setErr] = useState("");


const simpan = async (e) => {
  e.preventDefault();

  const r = await aksi.simpanKategoriToko(nama, lama);

  if (r.pesan) {
    return setErr(r.pesan);
  }

  setNama("");
  setLama(null);
  setErr("");
};


  const hapus = (k) => {
    if (window.confirm(`Hapus kategori toko "${k}"? Produknya tidak ikut terhapus.`)) {
      aksi.hapusKategoriToko(k);
      if (lama === k) {
        setLama(null);
        setNama("");
      }
    }
  };

  const jumlah = (k) =>
    db.produk.filter((p) => p.penjualId === pengguna.id && p.kategoriToko === k).length;

  const rows = daftar.map((k) => [
    k,
    jumlah(k),
    <span className="flex flex-wrap items-center gap-2" key="a">
      <button
        type="button"
        onClick={() => {
          setLama(k);
          setNama(k);
          setErr("");
        }}
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
      >
        Ubah
      </button>
      <button
        type="button"
        onClick={() => hapus(k)}
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
      >
        Hapus
      </button>
    </span>,
  ]);

  return (
    <>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Kategori Toko</h1>

      <form
        onSubmit={simpan}
        className="mb-3.5 flex flex-wrap items-center gap-2.5 overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
      >
        {err && (
          <p
            role="alert"
            className="w-full basis-full rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[0.92rem] text-red-700"
          >
            {err}
          </p>
        )}
        <input
          placeholder="Nama kategori toko"
          aria-label="Nama kategori toko"
          value={nama}
          onChange={(e) => {
            setNama(e.target.value);
            setErr("");
          }}
          className="min-w-[180px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-gray-800 outline-none focus:border-[#0f766e]"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-3 py-[5px] text-[0.85rem] font-semibold text-white hover:bg-[#115e59]"
        >
          {lama ? "Simpan" : "Tambah"}
        </button>
        {lama && (
          <button
            type="button"
            onClick={() => {
              setLama(null);
              setNama("");
              setErr("");
            }}
            className="cursor-pointer rounded-lg border border-transparent bg-transparent px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-slate-100"
          >
            Batal
          </button>
        )}
      </form>

      <Tabel
        heads={["Kategori toko", "Jumlah produk", "Aksi"]}
        rows={rows}
        kosong="Belum ada kategori toko."
      />
    </>
  );
}