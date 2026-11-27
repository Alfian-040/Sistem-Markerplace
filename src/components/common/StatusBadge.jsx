import { STATUS } from "../../utils/format";

const WARNA_STATUS = {
  menunggu_pembayaran: "bg-amber-100 text-amber-800",
  menunggu_konfirmasi: "bg-blue-100 text-blue-800",
  diproses: "bg-indigo-100 text-indigo-800",
  dalam_pengiriman: "bg-teal-100 text-teal-800",
  selesai: "bg-green-100 text-green-800",
  dibatalkan: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }) {
  const gaya = WARNA_STATUS[status] || "bg-gray-200 text-gray-800";
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${gaya}`}>
      {STATUS[status] || status}
    </span>
  );
}