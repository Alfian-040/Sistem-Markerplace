import { Link } from "react-router-dom";

function Daftar() {
  return (
    <section className="py-10 pb-16">
      <div className="mx-auto w-[min(560px,100%-32px)] rounded-[14px] border border-gray-200 bg-white p-7">
        <h1 className="mb-1.5 text-[1.6rem] font-bold text-gray-800">Daftar</h1>
        <p className="mb-5 text-gray-500">Pilih jenis akun yang ingin Anda buat.</p>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Link
            to="/daftar/pembeli"
            className="flex flex-col gap-1.5 rounded-xl border border-gray-200 p-[18px] text-gray-800 no-underline hover:border-[#0f766e] hover:bg-teal-50/60"
          >
            <strong className="text-[1.1rem] text-[#0f766e]">Pembeli</strong>
          </Link>
          <Link
            to="/daftar/penjual"
            className="flex flex-col gap-1.5 rounded-xl border border-gray-200 p-[18px] text-gray-800 no-underline hover:border-[#0f766e] hover:bg-teal-50/60"
          >
            <strong className="text-[1.1rem] text-[#0f766e]">Penjual</strong>
          </Link>
        </div>

        <p className="mt-5 text-center text-[0.92rem] text-gray-500">
          Sudah punya akun?{" "}
          <Link to="/masuk" className="font-semibold text-[#0f766e] hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Daftar;