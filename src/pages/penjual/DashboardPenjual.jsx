import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../context/Store";
import { rupiah } from "../../utils/format";
import { KOMISI_AWAL, rincian } from "../../utils/komisi";

// kunci tanggal lokal (YYYY-MM-DD), supaya pesanan tidak bergeser hari karena zona waktu
const kunci = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const hariTerakhir = (n) => {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i));
    return {
      kunci: kunci(d),
      label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      nilai: 0,
    };
  });
};

const singkat = (n) =>
  n >= 1e6
    ? `${(n / 1e6).toFixed(1).replace(".0", "")} jt`
    : n >= 1e3
    ? `${Math.round(n / 1e3)} rb`
    : String(n);

function Diagram({ judul, data, total, format, warnaBar }) {
  const maks = Math.max(...data.map((d) => d.nilai), 0);
  const panjang = data.length > 7;

  return (
    <div className="mb-3.5 flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4">
      <div className="mb-3.5 flex items-baseline justify-between gap-2">
        <h2 className="text-base font-bold text-gray-800">{judul}</h2>
        <strong className="text-base text-gray-800">{total}</strong>
      </div>

      {maks === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
          Belum ada data pada periode ini.
        </p>
      ) : (
        <div
          role="img"
          aria-label={`${judul}: ${data.map((d) => `${d.label} ${format(d.nilai)}`).join(", ")}`}
          className="flex h-[190px] items-end gap-1.5 pt-5"
        >
          {data.map((d, i) => (
            <div
              key={d.kunci}
              title={`${d.label}: ${format(d.nilai)}`}
              className="flex h-full min-w-0 flex-1 flex-col items-center"
            >
              <span className="mb-1 h-4 overflow-hidden text-[0.7rem] font-semibold whitespace-nowrap text-gray-500">
                {!panjang && d.nilai > 0 ? singkat(d.nilai) : ""}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className={`w-full max-w-[34px] rounded-t-md transition-[height] duration-300 ${warnaBar}`}
                  style={{
                    height: d.nilai > 0 ? `${Math.max((d.nilai / maks) * 100, 3)}%` : 0,
                  }}
                />
              </div>
              <span className="mt-1.5 h-4 overflow-hidden text-[0.7rem] whitespace-nowrap text-gray-500">
                {!panjang || i % 5 === 0 ? d.label : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPenjual() {
  const { db, pengguna } = useStore();
  const [hari, setHari] = useState(7);

  const pes = db.pesanan.filter((o) => o.penjualId === pengguna.id);

  // pendapatan bersih = total pesanan selesai dikurangi komisi marketplace
  const persen = db.pengaturan?.komisi ?? KOMISI_AWAL;
  const selesai = pes.filter((o) => o.status === "selesai");
  const kotor = selesai.reduce((t, o) => t + o.total, 0);
  const potongan = selesai.reduce((t, o) => t + rincian(o, persen).komisi, 0);
  const pendapatan = kotor - potongan;

  const menu = [
    [
      "Produk",
      db.produk.filter((p) => p.penjualId === pengguna.id).length,
      "/penjual/produk",
      "text-[#2563eb] hover:border-[#2563eb]",
      "bg-[#dbeafe] text-[#2563eb]",
    ],
    [
      "Pesanan baru",
      pes.filter((o) => o.status === "menunggu_konfirmasi").length,
      "/penjual/pesanan",
      "text-[#ea580c] hover:border-[#ea580c]",
      "bg-[#ffedd5] text-[#ea580c]",
    ],
    [
      "Pesanan diproses",
      pes.filter((o) => o.status === "diproses" || o.status === "dalam_pengiriman")
        .length,
      "/penjual/pesanan",
      "text-[#7c3aed] hover:border-[#7c3aed]",
      "bg-[#ede9fe] text-[#7c3aed]",
    ],
    [
      "Pendapatan bersih",
      rupiah(pendapatan),
      "/penjual/riwayat",
      "text-[#16a34a] hover:border-[#16a34a]",
      "bg-[#dcfce7] text-[#16a34a]",
    ],
  ];

  const masuk = hariTerakhir(hari);
  const uang = hariTerakhir(hari);
  pes.forEach((o) => {
    const k = kunci(new Date(o.tanggal));
    if (o.status !== "menunggu_pembayaran") {
      const b = masuk.find((x) => x.kunci === k);
      if (b) b.nilai += 1;
    }
    if (o.status === "selesai") {
      const b = uang.find((x) => x.kunci === k);
      if (b) b.nilai += rincian(o, persen).bersih;
    }
  });
  const totalMasuk = masuk.reduce((t, d) => t + d.nilai, 0);
  const totalUang = uang.reduce((t, d) => t + d.nilai, 0);

  return (
    <>
      <h1 className="mb-1 text-[1.6rem] font-bold text-gray-800">Pengelolaan Toko</h1>
      <p className="mb-3 text-[0.9rem] text-gray-500">{pengguna.namaToko}</p>

      <nav
        aria-label="Ringkasan toko"
        className="mb-7 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3.5"
      >
        {menu.map(([label, nilai, ke, kelasItem, kelasBadge]) => (
          <Link
            key={label}
            to={ke}
            className={`group flex flex-col gap-2 rounded-xl border border-gray-200 border-l-4 bg-white p-4 text-gray-800 no-underline transition-all hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] ${kelasItem}`}
          >
            <span className={`w-fit rounded-md px-2 py-0.5 text-xs font-semibold ${kelasBadge}`}>
              {label}
            </span>
            <strong className="text-[1.25rem] leading-[1.2] text-gray-800">{nilai}</strong>
          </Link>
        ))}
      </nav>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-[1.1rem] font-bold text-gray-800">Ringkasan penjualan</h2>
        <div role="group" aria-label="Periode diagram" className="inline-flex gap-1.5">
          {[7, 30].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setHari(n)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[0.85rem] font-semibold transition-colors ${
                n === hari
                  ? "border-[#0f766e] bg-[#0f766e] text-white"
                  : "border-slate-300 bg-white text-gray-500 hover:border-[#0f766e] hover:text-[#0f766e]"
              }`}
            >
              {n} hari
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Diagram
          judul="Pesanan masuk"
          data={masuk}
          total={`${totalMasuk} pesanan`}
          format={(n) => `${n} pesanan`}
          warnaBar="bg-[#0f766e]"
        />
        <Diagram
          judul="Pendapatan bersih"
          data={uang}
          total={rupiah(totalUang)}
          format={rupiah}
          warnaBar="bg-[#16a34a]"
        />
      </div>

      <p className="mt-1 text-[0.9rem] text-gray-500">
        Pendapatan bersih = total pesanan selesai ({rupiah(kotor)}) dikurangi komisi marketplace (
        {rupiah(potongan)}), per tanggal pesanan dibuat. Komisi saat ini {persen}%.
      </p>
    </>
  );
}