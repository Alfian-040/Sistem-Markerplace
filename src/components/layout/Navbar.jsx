import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { useStore } from "../../context/Store";

const menuUser = {
  pembeli: [
    { to: "/akun", label: "Akun Saya" },
    { to: "/pesanan", label: "Pesanan Saya" },
  ],
  penjual: [
    { to: "/penjual", label: "Toko Saya" },
    { to: "/penjual/pesanan", label: "Pesanan Masuk" },
    { to: "/penjual/akun", label: "Profil Saya" },
  ],
  pemilik: [
    { to: "/pemilik", label: "Dashboard" },
    { to: "/pemilik/akun", label: "Profil Saya" },
  ],
};

export default function Navbar() {
  const { db, pengguna, keranjang, aksi } = useStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();

  const q = params.get("q") ?? "";
  const katParam = params.get("kat") ?? "Semua";
  const [kata, setKata] = useState(q);

  useEffect(() => setKata(q), [q]);

  const diBeranda = pathname === "/";
    const tampilSearch =
    diBeranda ||
    pathname === "/keranjang" ||
    pathname.startsWith("/produk/") ||
    pathname.startsWith("/toko/");

  const alamat = (nilai) => {
    const p = new URLSearchParams();
    if (nilai.trim()) p.set("q", nilai.trim());
    if (katParam !== "Semua") p.set("kat", katParam);
    const s = p.toString();
    return s ? `/?${s}` : "/";
  };

  const ubah = (e) => {
    setKata(e.target.value);
    if (diBeranda) {
      navigate(alamat(e.target.value), { replace: true });
    }
  };

  const cari = (e) => {
    e.preventDefault();
    navigate(alamat(kata));
  };

  const [terbuka, setTerbuka] = useState(false);
  const kotak = useRef(null);

  useEffect(() => {
    if (!terbuka) return;
    const klikLuar = (e) => {
      if (kotak.current && !kotak.current.contains(e.target)) setTerbuka(false);
    };
    const tekanEsc = (e) => {
      if (e.key === "Escape") setTerbuka(false);
    };
    document.addEventListener("mousedown", klikLuar);
    document.addEventListener("keydown", tekanEsc);
    return () => {
      document.removeEventListener("mousedown", klikLuar);
      document.removeEventListener("keydown", tekanEsc);
    };
  }, [terbuka]);

  const keluar = () => {
    setTerbuka(false);
    navigate("/");
    aksi.keluar();
  };

  const totalItem = keranjang.reduce((t, i) => t + i.jumlah, 0);
  const belumBaca = pengguna
    ? db.notif.filter((n) => n.userId === pengguna.id && !n.dibaca).length
    : 0;
  const pembeli = pengguna?.peran === "pembeli";
  const username = pengguna ? (pengguna.username ?? pengguna.email.split("@")[0]) : "";

  // penjual memakai foto toko; peran lain memakai foto profil
  const fotoAkun = pengguna
    ? pengguna.peran === "penjual"
      ? (pengguna.fotoToko ?? pengguna.foto)
      : pengguna.foto
    : "";

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex min-h-16 w-[min(1120px,100%-32px)] flex-wrap items-center justify-between gap-4 py-2.5 md:flex-nowrap md:py-0">
        {/* KIRI: logo + pendaftaran penjual */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-[18px]">
          <Link className="flex items-center gap-2 text-[#0f766e] no-underline" to="/">
            <img src="/logo-lokalo.png" alt="" className="h-[42px] w-[42px] object-contain" />
            <span className="text-2xl font-bold">LOKALO</span>
          </Link>
          {!pengguna && (
            <Link
              className="whitespace-nowrap border-l border-gray-200 pl-3 text-[0.85rem] font-semibold text-gray-500 no-underline hover:text-[#0f766e] sm:pl-[18px] sm:text-[0.92rem]"
              to="/daftar/penjual"
            >
              Daftar Penjual
            </Link>
          )}
        </div>

        {tampilSearch && (
          <form
            className="order-3 flex min-w-0 flex-[1_0_100%] items-center gap-2 rounded-lg border-[1.5px] border-[#0f766e] bg-white p-1 focus-within:ring-2 focus-within:ring-[#0f766e]/15 md:order-none md:min-w-0 md:flex-1"
            onSubmit={cari}
            role="search"
          >
            <input
              type="search"
              placeholder="Cari produk atau nama toko UMKM..."
              aria-label="Cari produk atau nama toko"
              value={kata}
              onChange={ubah}
              className="w-full min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-gray-800 outline-none"
            />
            <button
              type="submit"
              aria-label="Cari"
              className="flex cursor-pointer items-center justify-center rounded-[5px] border-0 bg-[#0f766e] px-5 py-[9px] text-white hover:bg-[#115e59]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>
          </form>
        )}

        {/* KANAN: pembeli / akun / keranjang */}
        <nav className="flex shrink-0 items-center gap-2" aria-label="Menu utama">
          {pembeli && (
            <Link
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-800 no-underline hover:bg-slate-100 hover:text-[#0f766e]"
              to="/notifikasi"
              title="Notifikasi"
              aria-label={`Notifikasi, ${belumBaca} belum dibaca`}
            >
              <svg
                viewBox="0 0 24 24"
                width="26"
                height="26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
              {belumBaca > 0 && (
                <span className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-amber-500 px-1 text-[0.72rem] font-bold text-gray-800">
                  {belumBaca}
                </span>
              )}
            </Link>
          )}

          {pengguna ? (
            <div className="relative" ref={kotak}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={terbuka}
                onClick={() => setTerbuka((t) => !t)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2 py-1.5 font-semibold text-gray-800 hover:bg-slate-100"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-teal-100 text-[0.85rem] font-bold text-[#115e59]">
                  {fotoAkun ? (
                    <img src={fotoAkun} alt="" className="h-full w-full object-cover" />
                  ) : (
                    username[0].toUpperCase()
                  )}
                </span>
                <span className="hidden max-w-[140px] truncate sm:inline">{username}</span>
              </button>

              {terbuka && (
                <div
                  role="menu"
                  className="absolute top-[calc(100%+8px)] right-0 z-30 min-w-[200px] rounded-[10px] border border-gray-200 bg-white py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.14)]"
                >
                  {menuUser[pengguna.peran].map((m) => (
                    <Link
                      key={m.to}
                      to={m.to}
                      role="menuitem"
                      onClick={() => setTerbuka(false)}
                      className="block w-full px-[18px] py-3 text-left font-semibold text-gray-800 no-underline hover:bg-slate-100 hover:text-[#0f766e]"
                    >
                      {m.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={keluar}
                    className="block w-full cursor-pointer border-0 bg-transparent px-[18px] py-3 text-left font-semibold text-gray-800 hover:bg-slate-100 hover:text-[#0f766e]"
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                className="inline-block rounded-lg px-4 py-[9px] font-semibold text-gray-800 no-underline hover:bg-slate-100"
                to="/masuk"
              >
                Masuk
              </Link>
              <Link
                className="inline-block rounded-lg border border-[#0f766e] bg-white px-4 py-[9px] font-semibold text-[#0f766e] no-underline hover:bg-teal-50"
                to="/daftar/pembeli"
              >
                Daftar
              </Link>
            </>
          )}

          {(!pengguna || pembeli) && (
            <Link
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-gray-800 no-underline hover:bg-slate-100 hover:text-[#0f766e]"
              to="/keranjang"
              aria-label={`Keranjang, ${totalItem} item`}
              title="Keranjang"
            >
              <svg
                viewBox="0 0 24 24"
                width="26"
                height="26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {totalItem > 0 && (
                <span className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-amber-500 px-1 text-[0.72rem] font-bold text-gray-800">
                  {totalItem}
                </span>
              )}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}