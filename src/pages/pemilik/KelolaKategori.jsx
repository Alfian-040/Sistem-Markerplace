import { useState } from "react";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";

export default function KelolaKategori() {
  const { db, aksi } = useStore();
  const [f, setF] = useState({ nama: "" });
  const [err, setErr] = useState("");

  const simpan = async (e) => {
    e.preventDefault();

    const nama = f.nama.trim();

    if (!nama) return setErr("Nama kategori wajib diisi.");

    if (
      db.kategori.some(
        (k) =>
          k.nama.toLowerCase() === nama.toLowerCase() &&
          Number(k.id) !== Number(f.id)
      )
    ) {
      return setErr("Kategori sudah ada.");
    }

    const pesan = await aksi.simpanKategori({ ...f, nama });

    if (pesan) {
      setErr(pesan);
      return;
    }

    setF({ nama: "" });
    setErr("");
  };

  const hapus = async (id) => {
    if (window.confirm("Hapus kategori ini?")) {
      setErr(await aksi.hapusKategori(id));
    }
  };

  const rows = db.kategori.map((k) => [
    k.nama,
    db.produk.filter((p) => p.kategori === k.nama).length,
    <span className="flex flex-wrap items-center gap-2" key="a">
      <button
        type="button"
        onClick={() => {
          console.log("Kategori dipilih:", k);
          setF(k);
          setErr("");
        }}
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
      >
        Ubah
      </button>
      <button
        type="button"
        onClick={() => hapus(k.id)}
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
      >
        Hapus
      </button>
    </span>,
  ]);

  return (
    <>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Kelola Kategori</h1>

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
          placeholder="Nama kategori"
          value={f.nama}
          onChange={(e) => setF((x) => ({ ...x, nama: e.target.value }))}
          className="min-w-[180px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-gray-800 outline-none focus:border-[#0f766e]"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-3 py-[5px] text-[0.85rem] font-semibold text-white hover:bg-[#115e59]"
        >
          {f.id ? "Simpan" : "Tambah"}
        </button>
        {f.id && (
          <button
            type="button"
            onClick={() => {
              setF({ nama: "" });
              setErr("");
            }}
            className="cursor-pointer rounded-lg border border-transparent bg-transparent px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-slate-100"
          >
            Batal
          </button>
        )}
      </form>

      <Tabel heads={["Kategori", "Jumlah produk", "Aksi"]} rows={rows} />
    </>
  );
}