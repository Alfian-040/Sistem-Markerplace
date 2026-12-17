
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import { useStore } from "../../context/Store";

const tujuan = {
  pemilik: "/pemilik",
  penjual: "/penjual",
  pembeli: "/",
};

export default function Masuk() {
  const { aksi } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  const ubah = (e) => {
    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));

    setPesan("");
  };

  const kirim = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPesan("");

    try {
      const r = await aksi.masuk(form.email, form.password);

      if (r.pesan) {
        setPesan(r.pesan);
        return;
      }

      navigate(tujuan[r.akun.peran]);
    } catch (error) {
      setPesan(error.message || "Gagal masuk.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form
        onSubmit={kirim}
        noValidate
        className="w-full rounded-2xl bg-white p-6 shadow-lg"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Masuk
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Silakan masuk ke akun Anda.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={ubah}
              placeholder="Masukkan email"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#0f766e]"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={ubah}
              placeholder="Masukkan password"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#0f766e]"
            />
          </div>

          {pesan && (
            <p className="text-sm text-red-600">
              {pesan}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#0f766e] py-3 font-semibold text-white transition hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <p className="text-center text-[0.92rem] text-gray-500">
            Belum punya akun?{" "}
            <Link
              to="/daftar/pembeli"
              className="font-semibold text-[#0f766e] hover:underline"
            >
              Daftar
            </Link>
            {" · "}
            Ingin berjualan?{" "}
            <Link
              to="/daftar/penjual"
              className="font-semibold text-[#0f766e] hover:underline"
            >
              Daftar Penjual
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
