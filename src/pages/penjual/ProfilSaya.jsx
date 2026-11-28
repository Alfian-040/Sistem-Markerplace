import { useState } from "react";
import { Link } from "react-router-dom";
import Field from "../../components/common/Field";
import FormUbahPassword from "../../components/common/FormUbahPassword";
import { useStore } from "../../context/Store";

const REGEX_USERNAME = /^[a-zA-Z0-9._]{3,20}$/;
const hariIni = new Date().toISOString().slice(0, 10);

// Profil Saya khusus penjual (data pribadi pemilik toko).
// Nomor telepon, alamat usaha, dan foto toko diatur di Profil Toko.
export default function ProfilSaya() {
  const { pengguna, aksi } = useStore();
  const [form, setForm] = useState({
    username: pengguna.username || "",
    nama: pengguna.nama || "",
    gender: pengguna.gender || "",
    tglLahir: pengguna.tglLahir || "",
  });
  const [errors, setErrors] = useState({});
  const [pesan, setPesan] = useState("");

  const ubah = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((x) => ({ ...x, [name]: undefined }));
    setPesan("");
  };

  const simpan = (e) => {
    e.preventDefault();
    const er = {};
    if (!form.nama.trim()) er.nama = "Nama wajib diisi.";
    if (form.username.trim() && !REGEX_USERNAME.test(form.username.trim()))
      er.username =
        "Username 3–20 karakter: huruf, angka, titik, atau garis bawah.";
    if (form.tglLahir && form.tglLahir > hariIni)
      er.tglLahir = "Tanggal lahir tidak boleh di masa depan.";
    setErrors(er);
    if (Object.keys(er).length) return;

    const r = aksi.ubahProfil({
      username: form.username.trim(),
      nama: form.nama.trim(),
      gender: form.gender,
      tglLahir: form.tglLahir,
    });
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
        <h1 className="mb-1 text-[1.6rem] font-bold text-gray-800">
          Profil Saya
        </h1>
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

        <div className="rounded-xl border border-gray-200 bg-white p-6">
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
          <p className="mb-2.5 text-[0.9rem] text-gray-500">
            Nomor telepon, alamat usaha, dan foto toko diatur di{" "}
            <Link
              to="/penjual/toko"
              className="font-semibold text-[#0f766e] hover:underline"
            >
              Profil Toko
            </Link>
            .
          </p>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label
              id="lbl-gender"
              className="text-[0.92rem] font-semibold text-gray-800"
            >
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
            <label
              htmlFor="tglLahir"
              className="text-[0.92rem] font-semibold text-gray-800"
            >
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
              <span className="text-[0.85rem] text-red-700">
                {errors.tglLahir}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
          >
            Simpan
          </button>
        </div>
      </form>
      <FormUbahPassword />
    </div>
  );
}
