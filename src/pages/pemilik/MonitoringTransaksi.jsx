import { useState } from "react";
import * as XLSX from "xlsx";
import StatusBadge from "../../components/common/StatusBadge";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";
import { STATUS, rupiah, tanggal } from "../../utils/format";
import { KOMISI_AWAL, rincian } from "../../utils/komisi";

export default function MonitoringTransaksi() {
  const { db } = useStore();
  const persen = db.pengaturan?.komisi ?? KOMISI_AWAL;
  const [status, setStatus] = useState("");
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [buka, setBuka] = useState(null);

  const nama = (id) => db.akun.find((a) => a.id === id);
  const komisiDari = (o) =>
    o.status === "selesai" ? rupiah(rincian(o, persen).komisi) : "-";

  const daftar = db.pesanan
    .filter(
      (o) =>
        (!status || o.status === status) &&
        (!dari || o.tanggal.slice(0, 10) >= dari) &&
        (!sampai || o.tanggal.slice(0, 10) <= sampai),
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const totalTransaksi = daftar.reduce(
    (total, o) => total + Number(o.total || 0),
    0,
  );

  const totalKomisi = daftar.reduce(
    (total, o) =>
      total +
      (o.status === "selesai"
        ? Number(rincian(o, persen).komisi || 0)
        : 0),
    0,
  );

  const exportExcel = () => {
    const dataExcel = [
      ["Tanggal", "Pembeli", "Toko", "Total", "Komisi", "Status"],
      ...daftar.map((o) => [
        tanggal(o.tanggal),
        nama(o.pembeliId)?.nama || "-",
        nama(o.penjualId)?.namaToko || "-",
        Number(o.total || 0),
        o.status === "selesai"
          ? Number(rincian(o, persen).komisi || 0)
          : "-",
        STATUS[o.status] || o.status,
      ]),
      ["TOTAL", "", "", totalTransaksi, totalKomisi, ""],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(dataExcel);

    worksheet["!cols"] = [
      { wch: 18 },
      { wch: 25 },
      { wch: 30 },
      { wch: 20 },
      { wch: 20 },
      { wch: 25 },
    ];

    const barisTotal = dataExcel.length;

    ["D", "E"].forEach((kolom) => {
      for (let baris = 2; baris <= barisTotal; baris++) {
        const sel = worksheet[`${kolom}${baris}`];
        if (sel && typeof sel.v === "number") {
          sel.z = '"Rp" #,##0';
        }
      }
    });

    if (daftar.length > 0) {
      worksheet["!autofilter"] = {
        ref: `A1:F${daftar.length + 1}`,
      };
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Monitoring Transaksi",
    );

    const namaFile = `monitoring-transaksi-${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;

    XLSX.writeFile(workbook, namaFile);
  };

  const rows = daftar.map((o) => [
    tanggal(o.tanggal),
    nama(o.pembeliId)?.nama || "-",
    nama(o.penjualId)?.namaToko || "-",
    rupiah(o.total),
    komisiDari(o),
    <StatusBadge key="s" status={o.status} />,
    <button
      key="d"
      type="button"
      onClick={() => setBuka(buka?.id === o.id ? null : o)}
      className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
    >
      Detail
    </button>,
  ]);

  const footer = [
    "TOTAL",
    "",
    "",
    rupiah(totalTransaksi),
    rupiah(totalKomisi),
    "",
    "",
  ];

  const kelasKontrol =
    "rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-gray-800 outline-none focus:border-[#0f766e]";

  return (
    <>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">
        Monitoring Transaksi
      </h1>

      <div className="mb-3.5 flex flex-wrap items-center gap-2.5 overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4">
        <label className="flex items-center gap-2 text-[0.92rem] font-semibold text-gray-800">
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={kelasKontrol}
          >
            <option value="">Semua</option>
            {Object.entries(STATUS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-[0.92rem] font-semibold text-gray-800">
          Dari
          <input
            type="date"
            value={dari}
            onChange={(e) => setDari(e.target.value)}
            className={kelasKontrol}
          />
        </label>

        <label className="flex items-center gap-2 text-[0.92rem] font-semibold text-gray-800">
          Sampai
          <input
            type="date"
            value={sampai}
            onChange={(e) => setSampai(e.target.value)}
            className={kelasKontrol}
          />
        </label>

        <button
          type="button"
          onClick={exportExcel}
          className="rounded-lg bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#115e59]"
        >
          Export Excel
        </button>
      </div>

      <Tabel
        heads={["Tanggal", "Pembeli", "Toko", "Total", "Komisi", "Status", "Aksi"]}
        rows={rows}
        footer={footer}
        kosong="Data transaksi tidak ditemukan."
      />

      {buka && (
        <div className="mb-3.5 flex flex-col gap-1.5 overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4">
          <h2 className="text-lg font-bold text-gray-800">
            Detail transaksi No. {String(buka.id).slice(-6)}
          </h2>
          <p className="text-sm text-gray-800">
            Pembeli: {nama(buka.pembeliId)?.nama} · Penjual:{" "}
            {nama(buka.penjualId)?.namaToko}
          </p>
          <ul className="my-1 list-disc pl-5 text-sm text-gray-800">
            {buka.items.map((i) => (
              <li key={i.produkId}>
                {i.nama} x{i.jumlah} — {rupiah(i.harga * i.jumlah)}
              </li>
            ))}
          </ul>
          <p className="text-sm text-gray-800">
            Total {rupiah(buka.total)} · Pembayaran:{" "}
            {buka.dibayar ? "sudah dibayar" : "belum dibayar"}
            {buka.resi ? ` · Resi ${buka.resi}` : ""}
          </p>
          {buka.status === "selesai" &&
            (() => {
              const r = rincian(buka, persen);
              return (
                <p className="text-sm text-gray-800">
                  Komisi {r.persen}%: {rupiah(r.komisi)} · Diterima penjual:{" "}
                  {rupiah(r.bersih)}
                </p>
              );
            })()}
          <p className="text-[0.9rem] text-gray-500">Alamat: {buka.alamat}</p>
        </div>
      )}
    </>
  );
}
