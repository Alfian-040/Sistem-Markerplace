import { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useSearchParams
} from "react-router-dom";
import { useStore } from "../../context/Store";

const banners = [
  {
    gambar: "/Banner/promo1.jpg",
    label: "LOKALO • PRODUK PILIHAN",
    judul: "Bangga Belanja Lokal",
    deskripsi: "Dukung produk karya UMKM Indonesia.",
    warna: "#d9eade",
    teks: "#15523e"
  },
  {
    gambar: "/Banner/promo2.jpg",
    label: "FASHION NUSANTARA",
    judul: "Gaya Baru, Karya Lokal",
    deskripsi: "Jelajahi koleksi fashion khas Indonesia.",
    warna: "#f7e6d0",
    teks: "#75451e"
  },
  {
    gambar: "/Banner/promo3.jpg",
    label: "KULINER NUSANTARA",
    judul: "Jajanan Lokal Favorit",
    deskripsi: "Temukan cita rasa kuliner tradisional.",
    warna: "#f9edcc",
    teks: "#79531f"
  }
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

    if (kataBaru.trim()) {
      p.set("q", kataBaru.trim());
    }

    if (kategori && kategori !== "Semua") {
      p.set("kat", kategori);
    }

    const s = p.toString();
    return s ? `/?${s}` : "/";
  };

  const sebelumnya = () => {
    setSlide((s) => (s - 1 + banners.length) % banners.length);
  };

  const selanjutnya = () => {
    setSlide((s) => (s + 1) % banners.length);
  };

  // Kategori dan posisi indikator aktif
  const kategori = [
    "Semua",
    ...db.kategori.map((k) => k.nama)
  ];

  const indexAktif = Math.max(0, kategori.indexOf(aktif));

  return (
    <section className="promo-section">
      <div className="container">

        {/* Banner promosi */}
        <div className="promo-carousel">

          <div
            className="promo-track"
            style={{
              transform: `translateX(-${slide * 100}%)`
            }}
          >
            {banners.map((banner) => (
              <div
                key={banner.gambar}
                className="promo-slide"
                style={{
                  backgroundColor: banner.warna,
                  color: banner.teks
                }}
              >
                <div className="promo-content">
                  <span>{banner.label}</span>
                  <h2>{banner.judul}</h2>
                  <p>{banner.deskripsi}</p>
                </div>

                <div className="promo-image">
                  <img
                    src={banner.gambar}
                    alt={banner.judul}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Tombol sebelumnya */}
          <button
            type="button"
            className="promo-arrow prev"
            onClick={sebelumnya}
            aria-label="Banner sebelumnya"
          >
            ❮
          </button>

          {/* Tombol selanjutnya */}
          <button
            type="button"
            className="promo-arrow next"
            onClick={selanjutnya}
            aria-label="Banner selanjutnya"
          >
            ❯
          </button>

          {/* Indikator banner */}
          <div className="promo-dots">
            {banners.map((_, i) => (
              <button
                key={i}
                type="button"
                className={slide === i ? "dot active" : "dot"}
                onClick={() => setSlide(i)}
                aria-label={`Banner ${i + 1}`}
                aria-pressed={slide === i}
              />
            ))}
          </div>

        </div>

        {/* Filter kategori dengan animasi geser */}
        <div className="kategori-tabs">
          <div
            className="kategori-track"
            style={{
              minWidth: `${kategori.length * 100}px`
            }}
          >
            {kategori.map((n) => (
              <button
                key={n}
                type="button"
                className={`kategori-tab ${n === aktif ? "active" : ""}`}
                onClick={() => navigate(alamat(kata, n))}
                aria-pressed={n === aktif}
              >
                {n}
              </button>
            ))}

            {/* Garis hijau bergerak */}
            <div
              className="kategori-indicator"
              aria-hidden="true"
              style={{
                width: `${100 / kategori.length}%`,
                transform: `translateX(${indexAktif * 100}%)`
              }}
            />
          </div>
        </div>

      </div>
    </section>
  );
}