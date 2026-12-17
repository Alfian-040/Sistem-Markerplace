
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import { useStore } from "../../context/Store";
import Field from "../../components/common/Field";
import { validasiAkun } from "../../utils/validasiAkun";

const formAwal = {
  nama: "",
  email: "",
  password: "",
  konfirmasi: "",
};

function DaftarPembeli() {
  const { db, aksi } = useStore();
  const akun = db.akun;
  const onDaftar = aksi.daftar;

  const [form, setForm] = useState(formAwal);
  const [errors, setErrors] = useState({});
  const [selesai, setSelesai] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
      umum: undefined,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const hasil = validasiAkun(form, akun);
    setErrors(hasil);

    if (Object.keys(hasil).length > 0) return;

    setLoading(true);

    try {
      await onDaftar({
        peran: "pembeli",
        nama: form.nama.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      setSelesai(true);
    } catch (error) {
      setErrors({
        umum: error.message || "Pendaftaran gagal. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (selesai) {
    return (
      <AuthLayout>
        <div className="w-full rounded-[14px] border border-gray-200 bg-white p-7 text-center">
          <div
            aria-hidden="true"
            className="mx-auto mb-3.5 grid h-14 w-14 place-items-center rounded-full bg-teal-100 text-[1.8rem] text-[#0f766e]"
          >
            ✓
          </div>

          <h1 className="text-[1.6rem] font-bold text-gray-800">
            Akun berhasil dibuat
          </h1>

          <p className="mt-2 mb-5 text-gray-500">
            Akun pembeli Anda sudah aktif. Silakan masuk untuk mulai berbelanja.
          </p>

          <Link
            to="/masuk"
            className="inline-block rounded-lg bg-[#0f766e] px-4 py-[9px] font-semibold text-white no-underline hover:bg-[#115e59]"
          >
            Masuk sekarang
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const props = {
    form,
    errors,
    onChange: handleChange,
  };

  return (
    <AuthLayout>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full rounded-[14px] border border-gray-200 bg-white p-7"
      >
        <h1 className="mb-1.5 text-[1.6rem] font-bold text-gray-800">
          Daftar sebagai pembeli
        </h1>

        <p className="mb-5 text-gray-500">
          Buat akun untuk berbelanja produk UMKM.
        </p>

        {errors.umum && (
          <p className="mb-3 text-sm text-red-600">
            {errors.umum}
          </p>
        )}

        <Field label="Nama lengkap" name="nama" {...props} />

        <Field label="Email" name="email" type="email" {...props} />

        <Field
          label="Password"
          name="password"
          type="password"
          hint="Minimal 8 karakter."
          {...props}
        />

        <Field
          label="Konfirmasi password"
          name="konfirmasi"
          type="password"
          {...props}
        />

        <div className="mt-5 flex flex-col gap-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-lg border-0 bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Menyimpan..." : "Buat akun"}
          </button>

          <p className="text-center text-[0.92rem] text-gray-500">
            Sudah punya akun?{" "}
            <Link
              to="/masuk"
              className="font-semibold text-[#0f766e] hover:underline"
            >
              Masuk
            </Link>
            {" · "}
            Ingin berjualan?{" "}
            <Link
              to="/daftar/penjual"
              className="font-semibold text-[#0f766e] hover:underline"
            >
              Daftar sebagai penjual
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}

export default DaftarPembeli;
