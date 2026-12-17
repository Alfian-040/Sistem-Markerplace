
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
  namaToko: "",
  telepon: "",
  alamat: "",
  deskripsi: "",
};

const validasiToko = (form) => {
  const e = {};

  if (!form.namaToko.trim()) {
    e.namaToko = "Nama toko wajib diisi.";
  }

  if (!/^(\+62|62|0)8[0-9]{8,12}$/.test(form.telepon.replace(/[\s-]/g, ""))) {
    e.telepon = "Nomor telepon tidak valid, contoh 081234567890.";
  }

  if (!form.alamat.trim()) {
    e.alamat = "Alamat toko wajib diisi.";
  }

  return e;
};

const Ikon = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const PROMO = {
  judul: "Saatnya UMKM Naik Kelas!",
  intro: "Kembangkan bisnismu bersama LOKALO dan jangkau lebih banyak pelanggan.",
  poin: [
    {
      ikon: (
        <Ikon>
          <path d="M3 10l1.5-6h15L21 10" />
          <path d="M3 10a3 3 0 0 0 6 0a3 3 0 0 0 6 0a3 3 0 0 0 6 0" />
          <path d="M5 13v7h14v-7" />
          <path d="M10 20v-4h4v4" />
        </Ikon>
      ),
      judul: "Buka Toko Gratis",
      teks: "Mulai jualan online dengan mudah tanpa biaya pendaftaran toko.",
    },
    {
      ikon: (
        <Ikon>
          <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" />
          <path d="M8.5 12l2.5 2.5 4.5-5" />
        </Ikon>
      ),
      judul: "Dukungan untuk UMKM",
      teks: "Dapatkan kesempatan untuk mengembangkan usaha dan meningkatkan penjualan.",
    },
    {
      ikon: (
        <Ikon>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </Ikon>
      ),
      judul: "Perluas Pasar, Tingkatkan Penjualan",
      teks: "Jangkau lebih banyak pembeli dan buat produk lokal semakin dikenal.",
    },
    {
      ikon: (
        <Ikon>
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M17 14c2.5 0 4.5 2 4.5 5" />
        </Ikon>
      ),
      judul: "Tumbuh Bersama LOKALO",
      teks: "Jadikan produk lokal lebih mudah ditemukan dan dipercaya pelanggan.",
    },
  ],
};

const Promo = () => (
  <div className="max-w-[440px]">
    <h2 className="mb-3 text-[clamp(1.8rem,3.2vw,2.4rem)] leading-[1.15] font-bold text-[#0f766e]">
      {PROMO.judul}
    </h2>

    <p className="mb-6 text-[1.05rem] text-gray-500">{PROMO.intro}</p>

    <ul className="m-0 flex list-none flex-col gap-[18px] p-0">
      {PROMO.poin.map((p) => (
        <li key={p.judul} className="flex items-start gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-100 text-[#0f766e]">
            {p.ikon}
          </span>

          <div>
            <strong className="mb-0.5 block text-[1.02rem] text-gray-800">
              {p.judul}
            </strong>

            <p className="text-[0.93rem] leading-[1.45] text-gray-500">
              {p.teks}
            </p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

function DaftarPenjual() {
  const { db, aksi } = useStore();
  const akun = db.akun;
  const onDaftar = aksi.daftar;

  const [form, setForm] = useState(formAwal);
  const [errors, setErrors] = useState({});
  const [terdaftar, setTerdaftar] = useState(null);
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

    const hasil = {
      ...validasiAkun(form, akun),
      ...validasiToko(form),
    };

    setErrors(hasil);

    if (Object.keys(hasil).length > 0) return;

    setLoading(true);

    const akunBaru = {
      peran: "penjual",
      nama: form.nama.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      namaToko: form.namaToko.trim(),
      telepon: form.telepon.trim(),
      alamat: form.alamat.trim(),
      deskripsi: form.deskripsi.trim(),
    };

    try {
      const hasilDaftar = await onDaftar(akunBaru);
      setTerdaftar(hasilDaftar);
    } catch (error) {
      setErrors({
        umum: error.message || "Pendaftaran gagal. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (terdaftar) {
    return (
      <AuthLayout kiri={<Promo />} kelas="items-start">
        <div className="w-full rounded-[14px] border border-gray-200 bg-white p-7 text-center">
          <div
            aria-hidden="true"
            className="mx-auto mb-3.5 grid h-14 w-14 place-items-center rounded-full bg-teal-100 text-[1.8rem] text-[#0f766e]"
          >
            ✓
          </div>

          <h1 className="text-[1.6rem] font-bold text-gray-800">
            Pendaftaran terkirim
          </h1>

          <p className="mt-2 mb-5 text-gray-500">
            Toko <strong>{terdaftar.namaToko}</strong> ({terdaftar.email}) menunggu persetujuan
            pemilik marketplace. Anda baru bisa masuk setelah akun disetujui.
          </p>

          <Link
            to="/"
            className="inline-block rounded-lg bg-[#0f766e] px-4 py-[9px] font-semibold text-white no-underline hover:bg-[#115e59]"
          >
            Kembali ke Beranda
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
    <AuthLayout kiri={<Promo />} kelas="items-start">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full rounded-[14px] border border-gray-200 bg-white p-7"
      >
        <h1 className="mb-1.5 text-[1.6rem] font-bold text-gray-800">
          Daftar sebagai penjual
        </h1>

        <p className="mb-5 text-gray-500">
          Buka toko Anda di LOKALO. Pendaftaran akan diperiksa pemilik marketplace lebih dulu.
        </p>

        {errors.umum && (
          <p className="mb-3 text-sm text-red-600">
            {errors.umum}
          </p>
        )}

        <h2 className="mt-[22px] mb-2.5 text-xs font-bold tracking-wider text-[#0f766e] uppercase">
          Akun
        </h2>

        <Field label="Nama pemilik toko" name="nama" {...props} />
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

        <h2 className="mt-[22px] mb-2.5 text-xs font-bold tracking-wider text-[#0f766e] uppercase">
          Toko
        </h2>

        <Field label="Nama toko" name="namaToko" {...props} />

        <Field
          label="Nomor telepon / WhatsApp"
          name="telepon"
          type="tel"
          {...props}
        />

        <Field label="Alamat toko" name="alamat" area {...props} />

        <Field
          label="Deskripsi toko (opsional)"
          name="deskripsi"
          area
          {...props}
        />

        <div className="mt-5 flex flex-col gap-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-lg border-0 bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Mengirim pendaftaran..." : "Kirim pendaftaran"}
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
            Ingin berbelanja?{" "}
            <Link
              to="/daftar/pembeli"
              className="font-semibold text-[#0f766e] hover:underline"
            >
              Daftar sebagai pembeli
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}

export default DaftarPenjual;
