import { useRef, useState } from "react";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";
import { olahFoto } from "../../utils/gambar";
import { rupiah } from "../../utils/format";

const MAKS_FOTO = 5;
const MAKS_UKURAN = 2 * 1024 * 1024; // 2 MB per foto asli

const baru = (kat) => ({
  nama: "",
  kategori: kat,
  kategoriToko: "",
  harga: "",
  stok: "",
  berat: "",
  kondisi: "Baru",
  deskripsi: "",
  foto: [],
});
const inisial = (nama) =>
  nama
    .split(" ")
    .slice(0, 2)
    .map((k) => k[0])
    .join("");

export default function KelolaProduk() {
  const { db, pengguna, aksi } = useStore();
  const saya = db.produk.filter((p) => p.penjualId === pengguna.id);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState("");
  const [errFoto, setErrFoto] = useState("");
  const inputFoto = useRef(null);

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const pilihFoto = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    const sisa = MAKS_FOTO - form.foto.length;
    const pesan = [];
    const layak = [];
    for (const f of files) {
      if (!["image/jpeg", "image/png"].includes(f.type))
        pesan.push(`${f.name}: format harus JPEG atau PNG.`);
      else if (f.size > MAKS_UKURAN) pesan.push(`${f.name}: ukuran maksimal 2 MB.`);
      else layak.push(f);
    }
    if (layak.length > sisa) pesan.push(`Maksimal ${MAKS_FOTO} foto. Foto berlebih diabaikan.`);
    try {
      const hasil = await Promise.all(layak.slice(0, sisa).map((f) => olahFoto(f)));
      setForm((x) => ({ ...x, foto: [...x.foto, ...hasil].slice(0, MAKS_FOTO) }));
    } catch {
      pesan.push("Ada foto yang tidak dapat dibaca. Coba file lain.");
    }
    setErrFoto(pesan.join(" "));
  };

  const hapusFoto = (i) =>
    setForm((f) => ({ ...f, foto: f.foto.filter((_, x) => x !== i) }));
  const jadikanUtama = (i) =>
    setForm((f) => ({
      ...f,
      foto: [f.foto[i], ...f.foto.filter((_, x) => x !== i)],
    }));

  const buka = (p) => {
    setForm(
      p
        ? { ...baru(p.kategori), ...p, foto: p.foto || [] }
        : baru(db.kategori[0]?.nama || ""),
    );
    setErr("");
    setErrFoto("");
  };
  const tutup = () => {
    setForm(null);
    setErr("");
    setErrFoto("");
  };

  const simpan = (e) => {
    e.preventDefault();
    const harga = Number(form.harga),
      stok = Number(form.stok);
    const berat = form.berat === "" ? "" : Number(form.berat);
    if (!form.nama.trim() || !form.kategori)
      return setErr("Nama dan kategori wajib diisi.");
    if (!form.id && form.foto.length === 0)
      return setErr("Tambahkan minimal 1 foto produk.");
    if (!(harga > 0) || !Number.isInteger(stok) || stok < 0)
      return setErr(
        "Harga harus lebih dari 0 dan stok bilangan bulat 0 atau lebih.",
      );
    if (berat !== "" && !(berat > 0))
      return setErr("Berat harus lebih dari 0 gram, atau kosongkan.");
    aksi.simpanProduk({
      ...form,
      nama: form.nama.trim(),
      harga,
      stok,
      berat,
      penjualId: pengguna.id,
    });
    tutup();
  };

  const rows = saya.map((p) => [
    <span
      key="f"
      className="grid h-11 w-11 place-items-center overflow-hidden rounded-lg bg-gray-200 text-xs font-bold text-gray-700"
    >
      {p.foto?.[0] ? (
        <img src={p.foto[0]} alt="" className="h-full w-full object-cover" />
      ) : (
        inisial(p.nama)
      )}
    </span>,
    p.nama,
    p.kategori,
    p.kategoriToko || "-",
    rupiah(p.harga),
    p.stok,
    <span className="flex flex-wrap items-center gap-2" key="a">
      <button
        type="button"
        onClick={() => buka(p)}
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
      >
        Ubah
      </button>
      <button
        type="button"
        onClick={() =>
          window.confirm("Hapus produk ini?") && aksi.hapusProduk(p.id)
        }
        className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
      >
        Hapus
      </button>
    </span>,
  ]);

  const kelasFieldInput =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-gray-800 outline-none focus:border-[#0f766e]";
  const kelasSection =
    "mt-[22px] mb-2.5 text-xs font-bold tracking-wider text-[#0f766e] uppercase";

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.6rem] font-bold text-gray-800">Produk</h1>
        {!form && (
          <button
            type="button"
            onClick={() => buka(null)}
            className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
          >
            + Tambah produk
          </button>
        )}
      </div>

      {form && (
        <form
          onSubmit={simpan}
          noValidate
          className="mb-3.5 flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
        >
          <h2 className="text-lg font-bold text-gray-800">
            {form.id ? "Ubah produk" : "Tambah produk baru"}
          </h2>
          {err && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[0.92rem] text-red-700"
            >
              {err}
            </p>
          )}

          <h3 className={kelasSection}>Foto produk</h3>
          <div className="my-1.5 flex flex-wrap gap-3">
            {form.foto.map((src, i) => (
              <div
                key={i}
                className="relative flex w-28 flex-col overflow-hidden rounded-[10px] border border-gray-200 bg-[#f7f8f5]"
              >
                <img
                  src={src}
                  alt={`Foto produk ${i + 1}`}
                  className="block h-24 w-28 object-cover"
                />
                {i === 0 && (
                  <span className="absolute top-1.5 left-1.5 rounded bg-[#0f766e] px-1.5 py-0.5 text-[0.7rem] font-semibold text-white">
                    Foto utama
                  </span>
                )}
                <div className="flex flex-col border-t border-gray-200 bg-white">
                  {i > 0 && (
                    <button
                      type="button"
                      onClick={() => jadikanUtama(i)}
                      className="w-full cursor-pointer border-0 border-b border-gray-200 bg-transparent px-1.5 py-1 text-[0.75rem] font-semibold text-gray-800 hover:bg-slate-100"
                    >
                      Jadikan utama
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => hapusFoto(i)}
                    className="w-full cursor-pointer border-0 bg-transparent px-1.5 py-1 text-[0.75rem] font-semibold text-gray-800 hover:bg-slate-100"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
            {form.foto.length < MAKS_FOTO && (
              <button
                type="button"
                onClick={() => inputFoto.current.click()}
                className="flex h-[138px] w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] border border-dashed border-[#0f766e] bg-[#f7f8f5] p-2 text-[0.8rem] font-semibold text-[#0f766e] hover:bg-teal-50/60"
              >
                + Tambah foto
                <small className="text-[0.72rem] font-normal text-gray-500">
                  {form.foto.length}/{MAKS_FOTO}
                </small>
              </button>
            )}
          </div>
          <input
            ref={inputFoto}
            type="file"
            accept="image/jpeg,image/png"
            multiple
            hidden
            onChange={pilihFoto}
            aria-label="Pilih foto produk"
          />
          {errFoto && (
            <span className="mt-1 text-[0.85rem] text-red-700">{errFoto}</span>
          )}
          <span className="mt-1 text-xs text-gray-500">
            Maksimal {MAKS_FOTO} foto, JPEG atau PNG, 2 MB per foto. Foto pertama
            jadi foto utama.
          </span>

          <h3 className={kelasSection}>Informasi produk</h3>
          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="nama" className="text-[0.92rem] font-semibold text-gray-800">
              Nama produk
            </label>
            <input
              id="nama"
              name="nama"
              value={form.nama}
              onChange={ubah}
              className={kelasFieldInput}
            />
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label
              htmlFor="kategori"
              className="text-[0.92rem] font-semibold text-gray-800"
            >
              Kategori marketplace
            </label>
            <select
              id="kategori"
              name="kategori"
              value={form.kategori}
              onChange={ubah}
              className={kelasFieldInput}
            >
              {db.kategori.map((k) => (
                <option key={k.id}>{k.nama}</option>
              ))}
            </select>
            <span className="text-xs text-gray-500">
              Wajib. Menentukan produk muncul di filter kategori Beranda.
            </span>
          </div>

          {(pengguna.kategoriToko || []).length > 0 && (
            <div className="mb-3.5 flex flex-col gap-1.5">
              <label
                htmlFor="kategoriToko"
                className="text-[0.92rem] font-semibold text-gray-800"
              >
                Kategori toko (opsional)
              </label>
              <select
                id="kategoriToko"
                name="kategoriToko"
                value={form.kategoriToko || ""}
                onChange={ubah}
                className={kelasFieldInput}
              >
                <option value="">Tanpa kategori toko</option>
                {pengguna.kategoriToko.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500">
                Untuk mengelompokkan produk di etalase toko Anda.
              </span>
            </div>
          )}

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label
              htmlFor="deskripsi"
              className="text-[0.92rem] font-semibold text-gray-800"
            >
              Deskripsi produk
            </label>
            <textarea
              id="deskripsi"
              name="deskripsi"
              value={form.deskripsi}
              onChange={ubah}
              className={`${kelasFieldInput} min-h-[84px] resize-y`}
            />
          </div>

          <h3 className={kelasSection}>Harga dan stok</h3>
          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="harga" className="text-[0.92rem] font-semibold text-gray-800">
              Harga (Rp)
            </label>
            <input
              id="harga"
              name="harga"
              type="number"
              min="1"
              value={form.harga}
              onChange={ubah}
              className={kelasFieldInput}
            />
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="stok" className="text-[0.92rem] font-semibold text-gray-800">
              Stok
            </label>
            <input
              id="stok"
              name="stok"
              type="number"
              min="0"
              value={form.stok}
              onChange={ubah}
              className={kelasFieldInput}
            />
          </div>

          <h3 className={kelasSection}>Pengiriman dan kondisi</h3>
          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="berat" className="text-[0.92rem] font-semibold text-gray-800">
              Berat (gram, opsional)
            </label>
            <input
              id="berat"
              name="berat"
              type="number"
              min="1"
              value={form.berat}
              onChange={ubah}
              className={kelasFieldInput}
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={tutup}
              className="cursor-pointer rounded-lg border border-transparent bg-transparent px-4 py-[9px] font-semibold text-gray-800 hover:bg-slate-100"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <Tabel
        heads={["Foto", "Produk", "Kategori", "Kategori Toko", "Harga", "Stok", "Aksi"]}
        rows={rows}
        kosong="Belum ada produk."
      />
    </>
  );
}
