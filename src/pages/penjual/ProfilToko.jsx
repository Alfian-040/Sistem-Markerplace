import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../../components/common/Avatar";
import Field from "../../components/common/Field";
import { useStore } from "../../context/Store";

const REGEX_HP = /^(\+62|62|0)8[0-9]{8,12}$/;
const MAKS_FOTO_KB = 500; // ubah angka ini untuk mengganti batas ukuran foto

// Potong persegi dari tengah, kecilkan ke 256px, simpan sebagai JPEG ringan
const olahFoto = (file) =>
  new Promise((ok, gagal) => {
    const baca = new FileReader();
    baca.onerror = gagal;
    baca.onload = () => {
      const img = new Image();
      img.onerror = gagal;
      img.onload = () => {
        const sisi = Math.min(img.width, img.height);
        const kanvas = document.createElement("canvas");
        kanvas.width = kanvas.height = 256;
        kanvas
          .getContext("2d")
          .drawImage(
            img,
            (img.width - sisi) / 2,
            (img.height - sisi) / 2,
            sisi,
            sisi,
            0,
            0,
            256,
            256,
          );
        ok(kanvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = baca.result;
    };
    baca.readAsDataURL(file);
  });

export default function ProfilToko() {
  const { pengguna, aksi } = useStore();
  const [form, setForm] = useState({
    namaToko: pengguna.namaToko || "",
    telepon: pengguna.telepon || "",
    alamat: pengguna.alamat || "",
    deskripsi: pengguna.deskripsi || "",
    // akun lama masih menyimpan foto di field "foto", jadi dipakai sebagai cadangan
    foto: pengguna.fotoToko ?? pengguna.foto ?? "",
  });
  const [errors, setErrors] = useState({});
  const [pesan, setPesan] = useState("");
  const inputFoto = useRef(null);

  const ubah = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((x) => ({ ...x, [name]: undefined }));
    setPesan("");
  };

  const pilihFoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type))
      return setErrors((x) => ({ ...x, foto: "Format foto harus JPEG atau PNG." }));
    if (file.size > MAKS_FOTO_KB * 1024)
      return setErrors((x) => ({
        ...x,
        foto: `Ukuran foto maksimal ${MAKS_FOTO_KB} KB.`,
      }));
    try {
      const foto = await olahFoto(file);
      setForm((f) => ({ ...f, foto }));
      setErrors((x) => ({ ...x, foto: undefined }));
      setPesan("");
    } catch {
      setErrors((x) => ({ ...x, foto: "Foto tidak dapat dibaca. Coba file lain." }));
    }
  };

  const simpan = (e) => {
    e.preventDefault();
    const er = {};
    if (!form.namaToko.trim()) er.namaToko = "Nama toko wajib diisi.";
    if (!REGEX_HP.test(form.telepon.replace(/[\s-]/g, "")))
      er.telepon = "Nomor telepon tidak valid, contoh 081234567890.";
    if (!form.alamat.trim()) er.alamat = "Alamat toko wajib diisi.";
    setErrors(er);
    if (Object.keys(er).length) return;

    aksi.ubahAkun(pengguna.id, {
      namaToko: form.namaToko.trim(),
      telepon: form.telepon.trim(),
      alamat: form.alamat.trim(),
      deskripsi: form.deskripsi.trim(),
      fotoToko: form.foto,
    });
    setPesan("Profil toko berhasil disimpan.");
  };

  const props = { form, errors, onChange: ubah };

  return (
    <form
      onSubmit={simpan}
      noValidate
      className="mb-3.5 flex max-w-[560px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
    >
      <h1 className="mb-1 text-[1.6rem] font-bold text-gray-800">Profil Toko</h1>
      <p className="mb-2.5 text-[0.9rem] text-gray-500">
        Informasi ini tampil di halaman toko Anda.{" "}
        <Link
          to={`/toko/${pengguna.id}`}
          className="font-semibold text-[#0f766e] hover:underline"
        >
          Lihat halaman toko
        </Link>
      </p>
      {pesan && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[0.92rem] text-green-800"
        >
          {pesan}
        </p>
      )}

      <div className="mb-4 flex flex-col items-start gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center">
        <Avatar foto={form.foto} size={96} nama={form.namaToko} />
        <div className="flex flex-col items-start gap-2">
          <span className="text-[0.92rem] font-semibold text-gray-800">Foto toko</span>
          <input
            ref={inputFoto}
            type="file"
            accept="image/jpeg,image/png"
            hidden
            onChange={pilihFoto}
            aria-label="Pilih foto toko"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputFoto.current.click()}
              className="cursor-pointer rounded-lg border border-[#0f766e] bg-white px-3 py-[5px] text-[0.85rem] font-semibold text-[#0f766e] hover:bg-teal-50"
            >
              Pilih Foto
            </button>
            {form.foto && (
              <button
                type="button"
                onClick={() => {
                  setForm((f) => ({ ...f, foto: "" }));
                  setPesan("");
                }}
                className="cursor-pointer rounded-lg border border-transparent bg-transparent px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-slate-100"
              >
                Hapus Foto
              </button>
            )}
          </div>
          {errors.foto && <span className="text-[0.85rem] text-red-700">{errors.foto}</span>}
          <span className="text-xs text-gray-500">
            Ukuran maksimal {MAKS_FOTO_KB} KB. Format: JPEG atau PNG.
          </span>
        </div>
      </div>

      <Field label="Nama toko" name="namaToko" {...props} />
      <Field label="Nomor telepon / WhatsApp" name="telepon" type="tel" {...props} />
      <Field label="Alamat toko" name="alamat" area {...props} />
      <Field label="Deskripsi toko" name="deskripsi" area {...props} />

      <button
        type="submit"
        className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
      >
        Simpan
      </button>
    </form>
  );
}
