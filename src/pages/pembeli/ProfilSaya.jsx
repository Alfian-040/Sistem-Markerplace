import { useRef, useState } from "react";
import Avatar from "../../components/common/Avatar";
import Field from "../../components/common/Field";
import FormUbahPassword from "../../components/common/FormUbahPassword";
import { useStore } from "../../context/Store";

const REGEX_HP = /^(\+62|62|0)8[0-9]{8,12}$/;
const REGEX_USERNAME = /^[a-zA-Z0-9._]{3,20}$/;
const hariIni = new Date().toISOString().slice(0, 10);
const MAKS_FOTO_KB = 500;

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

export default function ProfilSaya() {
  const { pengguna, aksi } = useStore();
  const penjual = pengguna.peran === "penjual";
  const [form, setForm] = useState({
    username: pengguna.username || "",
    nama: pengguna.nama || "",
    telepon: penjual ? "" : pengguna.telepon || "",
    gender: pengguna.gender || "",
    tglLahir: pengguna.tglLahir || "",
    foto: pengguna.foto || "",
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
    if (!form.nama.trim()) er.nama = "Nama wajib diisi.";
    if (form.username.trim() && !REGEX_USERNAME.test(form.username.trim()))
      er.username = "Username 3–20 karakter: huruf, angka, titik, atau garis bawah.";
    if (form.telepon.trim() && !REGEX_HP.test(form.telepon.replace(/[\s-]/g, "")))
      er.telepon = "Nomor telepon tidak valid, contoh 081234567890.";
    if (form.tglLahir && form.tglLahir > hariIni)
      er.tglLahir = "Tanggal lahir tidak boleh di masa depan.";
    setErrors(er);
    if (Object.keys(er).length) return;

    const patch = {
      username: form.username.trim(),
      nama: form.nama.trim(),
      gender: form.gender,
      tglLahir: form.tglLahir,
      foto: form.foto,
      ...(penjual ? {} : { telepon: form.telepon.trim() }),
    };
    const r = aksi.ubahProfil(patch);
    if (r.pesan) return setErrors({ username: r.pesan });
    setPesan("Profil berhasil disimpan.");
  };

  const props = { form, errors, onChange: ubah };

  return (
    <div>
      <form
        onSubmit={simpan}
        noValidate
        className="mb-3.5 flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
      >
        <h1 className="mb-2 text-[1.6rem] font-bold text-gray-800">Profil Saya</h1>
        <p className="mb-2.5 text-[0.9rem] text-gray-500">
          Kelola informasi profil Anda untuk mengontrol dan mengamankan akun.
        </p>
        {pesan && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[0.92rem] text-green-800"
          >
            {pesan}
          </p>
        )}

        <div className="grid grid-cols-1 gap-8 rounded-xl border border-gray-200 bg-white p-6 md:grid-cols-[1fr_240px]">
          <div>
            <Field
              label="Username"
              name="username"
              hint="Tampil di menu akun. Boleh dikosongkan."
              {...props}
            />
            <Field label="Nama" name="nama" {...props} />
            <Field
              label="Email"
              name="email"
              type="email"
              disabled
              hint="Email tidak dapat diubah."
              form={{ ...form, email: pengguna.email }}
              errors={errors}
              onChange={() => {}}
            />
            {penjual ? (
              <p className="mb-2.5 text-[0.9rem] text-gray-500">
                Nomor telepon dan alamat usaha diatur di menu Toko Saya &gt; Profil Toko.
              </p>
            ) : (
              <Field label="Nomor telepon" name="telepon" type="tel" {...props} />
            )}

            <div className="mb-3.5 flex flex-col gap-1.5">
              <label id="lbl-gender" className="text-[0.92rem] font-semibold text-gray-800">
                Jenis kelamin
              </label>
              <div
                role="radiogroup"
                aria-labelledby="lbl-gender"
                className="flex flex-row gap-5 pt-2.5"
              >
                {[
                  ["L", "Laki-laki"],
                  ["P", "Perempuan"],
                ].map(([v, l]) => (
                  <label
                    key={v}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm"
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={v}
                      checked={form.gender === v}
                      onChange={ubah}
                      className="accent-[#0f766e]"
                    />{" "}
                    {l}
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-3.5 flex flex-col gap-1.5">
              <label htmlFor="tglLahir" className="text-[0.92rem] font-semibold text-gray-800">
                Tanggal lahir
              </label>
              <input
                id="tglLahir"
                name="tglLahir"
                type="date"
                max={hariIni}
                value={form.tglLahir}
                onChange={ubah}
                aria-invalid={errors.tglLahir ? "true" : "false"}
                className={`rounded-lg border bg-white px-3 py-2 text-gray-800 outline-none ${
                  errors.tglLahir
                    ? "border-red-600"
                    : "border-slate-300 focus:border-[#0f766e]"
                }`}
              />
              {errors.tglLahir && (
                <span className="text-[0.85rem] text-red-700">{errors.tglLahir}</span>
              )}
            </div>

            <button
              type="submit"
              className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
            >
              Simpan
            </button>
          </div>

          <div className="order-first flex flex-col items-center gap-3 border-b border-gray-200 pb-5 text-center md:order-none md:border-r-0 md:border-b-0 md:border-l md:border-gray-200 md:pr-0 md:pb-0 md:pl-6">
            <Avatar foto={form.foto} size={110} />
            <input
              ref={inputFoto}
              type="file"
              accept="image/jpeg,image/png"
              hidden
              onChange={pilihFoto}
              aria-label="Pilih foto profil"
            />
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
            {errors.foto && <span className="text-[0.85rem] text-red-700">{errors.foto}</span>}
            <span className="text-xs text-gray-500">
              Ukuran maksimal {MAKS_FOTO_KB} KB.
              <br />
              Format: JPEG atau PNG.
            </span>
          </div>
        </div>
      </form>

      <FormUbahPassword />
    </div>
  );
}