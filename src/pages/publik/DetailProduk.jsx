import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import { useStore } from "../../context/Store";

const tujuan = { pemilik: "/pemilik", penjual: "/penjual", pembeli: "/" };

export default function Masuk() {
  const { aksi } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [pesan, setPesan] = useState("");

  const ubah = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPesan("");
  };

  const kirim = (e) => {
    e.preventDefault();
    const r = aksi.masuk(form.email, form.password);
    if (r.pesan) return setPesan(r.pesan);
    navigate(tujuan[r.akun.peran]);
  };

  return (
    <AuthLayout>
      <form
        onSubmit={kirim}
        noValidate
        className="w-full rounded-[14px] border border-gray-200 bg-white p-7"
      >
        <h1 className="mb-1.5 text-[1.6rem] font-bold text-gray-800">Masuk</h1>
        <p className="mb-5 text-gray-500" />
        {pesan && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[0.92rem] text-red-700"
          >
            {pesan}
          </p>
        )}
        <div className="mb-3.5 flex flex-col gap-1.5">
          <label htmlFor="email" className="text-[0.92rem] font-semibold text-gray-800">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={ubah}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-gray-800 outline-none focus:border-[#0f766e]"
          />
        </div>
        <div className="mb-3.5 flex flex-col gap-1.5">
          <label htmlFor="password" className="text-[0.92rem] font-semibold text-gray-800">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={ubah}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-gray-800 outline-none focus:border-[#0f766e]"
          />
        </div>
        <div className="mt-5 flex flex-col gap-3">
          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg border-0 bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
          >
            Masuk
          </button>
          <p className="text-center text-[0.92rem] text-gray-500">
            Belum punya akun?{" "}
            <Link to="/daftar/pembeli" className="font-semibold text-[#0f766e] hover:underline">
              Daftar
            </Link>
            {" · "}
            Ingin berjualan?{" "}
            <Link to="/daftar/penjual" className="font-semibold text-[#0f766e] hover:underline">
              Daftar Penjual
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}