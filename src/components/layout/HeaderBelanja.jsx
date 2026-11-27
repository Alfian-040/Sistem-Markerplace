import { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useStore } from "../../context/Store";

const banners = [
  {
    gambar: "/banner/promo1.jpg",
    label: "LOKALO • PRODUK PILIHAN",
    judul: "Bangga Belanja Lokal",
    deskripsi: "Dukung produk karya UMKM Indonesia.",
    warna: "#d9eade",
    teks: "#15523e",
  },
  {
    gambar: "/banner/promo2.jpg",
    label: "FASHION NUSANTARA",
    judul: "Gaya Baru, Karya Lokal",
    deskripsi: "Jelajahi koleksi fashion khas Indonesia.",
    warna: "#f7e6d0",
    teks: "#75451e",
  },
  {
    gambar: "/banner/promo3.jpg",
    label: "KULINER NUSANTARA",
    judul: "Jajanan Lokal Favorit",
    deskripsi: "Temukan cita rasa kuliner tradisional.",
    warna: "#f9edcc",
    teks: "#79531f",
  },
];

export default function HeaderBelanja() {
  const { db } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const kata = params.get("q") ?? "";
  const aktif = params.get("kat") ?? "Semua";
  const diBeranda = pathname === "/";

  const [slide, setSlide] = useState(0);

  // Carousel otomatis
  useEffect(() => {
    if (!diBeranda) return;

    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % banners.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [diBeranda, slide]);

  // Hanya tampil di beranda
  if (!diBeranda) return null;

  const alamat = (kataBaru, kategori) => {
    const p = new URLSearchParams();
    if (kataBaru.trim()) p.set("q", kataBaru.trim());
    if (kategori && kategori !== "Semua") p.set("kat", kategori);
    const s = p.toString();
    return s ? `/?${s}` : "/";
  };

  const sebelumnya = () => {
    setSlide((s) => (s - 1 + banners.length) % banners.length);
  };

  const selanjutnya = () => {
    setSlide((s) => (s + 1) % banners.length);
  };

  const kategori = ["Semua", ...db.kategori.map((k) => k.nama)];
  const indexAktif = Math.max(0, kategori.indexOf(aktif));

  return (
    <section className="bg-[#f7f8f5] pt-3 pb-2.5 sm:pt-6">
      <div className="mx-auto w-[min(1120px,100%-32px)]">
        {/* Banner promosi */}
        <div className="relative h-[230px] w-full overflow-hidden rounded-xl bg-gray-200 sm:h-[290px]">
          <div
            className="flex h-full transition-transform duration-500 ease-in-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${slide * 100}%)` }}
          >
            {banners.map((banner) => (
              <div
                key={banner.gambar}
                className="flex h-full min-w-full flex-[0_0_100%]"
                style={{
                  backgroundColor: banner.warna,
                  color: banner.teks,
                }}
              >
                <div className="flex w-[57%] flex-col justify-center px-5 py-4 sm:px-11 sm:py-6">
                  <span className="mb-2 text-xs font-medium tracking-wider sm:mb-3 sm:text-sm">
                    {banner.label}
                  </span>
                  <h2 className="mb-2 text-xl leading-tight font-bold sm:text-3xl">
                    {banner.judul}
                  </h2>
                  <p className="text-xs leading-relaxed sm:text-[15px]">
                    {banner.deskripsi}
                  </p>
                </div>

                <div className="h-full w-[43%] overflow-hidden">
                  <img
                    src={banner.gambar}
                    alt={banner.judul}
                    className="block h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={sebelumnya}
            aria-label="Banner sebelumnya"
            className="absolute top-1/2 left-2.5 h-[35px] w-[25px] -translate-y-1/2 cursor-pointer rounded-full border-0 bg-white/90 text-sm text-gray-700 hover:bg-white sm:h-7 sm:w-7"
          >
            ❮
          </button>

          <button
            type="button"
            onClick={selanjutnya}
            aria-label="Banner selanjutnya"
            className="absolute top-1/2 right-2.5 h-[35px] w-[25px] -translate-y-1/2 cursor-pointer rounded-full border-0 bg-white/90 text-sm text-gray-700 hover:bg-white sm:h-7 sm:w-7"
          >
            ❯
          </button>

          <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-2 sm:bottom-3">
            {banners.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSlide(i)}
                aria-label={`Banner ${i + 1}`}
                aria-pressed={slide === i}
                className={`h-[9px] cursor-pointer rounded-full border-0 p-0 ${
                  slide === i ? "w-[22px] bg-white" : "w-[9px] bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Filter kategori dengan animasi geser */}
        <div className="mt-[18px] overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <div
            className="relative flex w-full"
            style={{ minWidth: `${kategori.length * 100}px` }}
          >
            {kategori.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => navigate(alamat(kata, n))}
                aria-pressed={n === aktif}
                className={`min-w-0 flex-1 cursor-pointer border-0 bg-transparent px-2.5 py-4 text-[15px] whitespace-nowrap transition-colors hover:bg-[#f5faf9] hover:text-[#0f766e] ${
                  n === aktif ? "font-semibold text-[#0f766e]" : "text-gray-500"
                }`}
              >
                {n}
              </button>
            ))}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[3px] rounded-t bg-[#0f766e] transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{
                width: `${100 / kategori.length}%`,
                transform: `translateX(${indexAktif * 100}%)`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}