import { useState } from "react";

// Ganti jika nama atau format file logo Anda berbeda (file ada di folder public/)
const LOGO = "/logo-lokalo.png";

// Tata letak halaman Masuk dan Daftar: sisi kiri (logo, atau isi `kiri` jika diberikan), form di kanan
export default function AuthLayout({ children, kiri, kelas = "" }) {
  const [gagal, setGagal] = useState(false);

  return (
    <section
      className={`mx-auto grid w-[min(1000px,100%-32px)] grid-cols-1 gap-4 py-6 pb-12 md:grid-cols-2 md:gap-12 md:py-12 md:pb-16 ${kelas}`}
    >
      <div className="flex items-center justify-center">
        {kiri ??
          (gagal ? (
            <span className="text-4xl font-bold text-[#0f766e] md:text-5xl">LOKALO</span>
          ) : (
            <img
              className="aspect-[4/3] w-60 object-cover mix-blend-multiply md:w-[min(440px,100%)]"
              src={LOGO}
              alt="LOKALO - Marketplace Produk UMKM Lokal"
              onError={() => setGagal(true)}
            />
          ))}
      </div>
      <div>{children}</div>
    </section>
  );
}