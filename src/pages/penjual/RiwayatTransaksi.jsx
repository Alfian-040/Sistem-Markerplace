import * as XLSX from "xlsx";
import StatusBadge from "../../components/common/StatusBadge";
import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";
import { STATUS, rupiah, tanggal } from "../../utils/format";
import { KOMISI_AWAL, rincian } from "../../utils/komisi";

export default function RiwayatTransaksi() {
  const { db, pengguna } = useStore();
  const persen = db.pengaturan?.komisi ?? KOMISI_AWAL;

  const daftar = db.pesanan
    .filter(
      (o) =>
        o.penjualId === pengguna.id &&
        ["selesai", "dibatalkan"].includes(o.status),
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const selesai = daftar.filter((o) => o.status === "selesai");

  const totalTransaksi = selesai.reduce(
    (total, o) => total + Number(o.total || 0),
    0,
  );

  const totalKomisi = selesai.reduce(
    (total, o) => total + Number(rincian(o, persen).komisi || 0),
    0,
  );

  const totalDiterima = selesai.reduce(
    (total, o) => total + Number(rincian(o, persen).bersih || 0),
    0,
  );

  const exportExcel = () => {
    const dataExcel = [
      ["Tanggal", "Pembeli", "Produk", "Total", "Komisi", "Diterima", "Status"],
      ...daftar.map((o) => {
        const isSelesai = o.status === "selesai";
        const r = rincian(o, persen);

        return [
          tanggal(o.tanggal),
          db.akun.find((a) => a.id === o.pembeliId)?.nama || "-",
          o.items.map((i) => `${i.nama} x${i.jumlah}`).join(", "),
          Number(o.total || 0),
          isSelesai ? Number(r.komisi || 0) : "-",
          isSelesai ? Number(r.bersih || 0) : "-",
          STATUS[o.status] || o.status,
        ];
      }),
      ["TOTAL", "", "", totalTransaksi, totalKomisi, totalDiterima, ""],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(dataExcel);

    worksheet["!cols"] = [
      { wch: 18 },
      { wch: 25 },
      { wch: 45 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
    ];

    const barisTotal = dataExcel.length;

    ["D", "E", "F"].forEach((kolom) => {
      for (let baris = 2; baris <= barisTotal; baris++) {
        const sel = worksheet[`${kolom}${baris}`];
        if (sel && typeof sel.v === "number") {
          sel.z = '"Rp" #,##0';
        }
      }
    });

    if (daftar.length > 0) {
      worksheet["!autofilter"] = {
        ref: `A1:G${daftar.length + 1}`,
      };
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Riwayat Transaksi");

    const namaFile = `riwayat-transaksi-${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;

    XLSX.writeFile(workbook, namaFile);
  };

  const rows = daftar.map((o) => {
    const isSelesai = o.status === "selesai";
    const r = rincian(o, persen);

    return [
      tanggal(o.tanggal),
      db.akun.find((a) => a.id === o.pembeliId)?.nama || "-",
      o.items.map((i) => `${i.nama} x${i.jumlah}`).join(", "),
      rupiah(o.total),
      isSelesai ? `${rupiah(r.komisi)} (${r.persen}%)` : "-",
      isSelesai ? rupiah(r.bersih) : "-",
      <StatusBadge key="s" status={o.status} />,
    ];
  });

  const footer = [
    "TOTAL",
    "",
    "",
    rupiah(totalTransaksi),
    rupiah(totalKomisi),
    rupiah(totalDiterima),
    "",
  ];

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.6rem] font-bold text-gray-800">
          Riwayat Transaksi
        </h1>

        <button
          type="button"
          onClick={exportExcel}
          className="rounded-lg bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#115e59]"
        >
          Export Excel
        </button>
      </div>

      <Tabel
        heads={[
          "Tanggal",
          "Pembeli",
          "Produk",
          "Total",
          "Komisi",
          "Diterima",
          "Status",
        ]}
        rows={rows}
        footer={footer}
        kosong="Belum ada transaksi selesai."
      />
    </>
  );
}
