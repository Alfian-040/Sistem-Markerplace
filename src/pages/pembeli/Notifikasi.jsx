import { useStore } from "../../context/Store";
import { tanggal } from "../../utils/format";

export default function Notifikasi() {
  const { db, pengguna, aksi } = useStore();
  const saya = db.notif
    .filter((n) => n.userId === pengguna.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  return (
    <section className="mx-auto w-[min(1120px,100%-32px)] py-8 pb-14">
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Notifikasi</h1>
      {saya.some((n) => !n.dibaca) && (
        <button
          type="button"
          onClick={aksi.bacaSemuaNotif}
          className="cursor-pointer rounded-lg border border-[#0f766e] bg-white px-3 py-[5px] text-[0.85rem] font-semibold text-[#0f766e] hover:bg-teal-50"
        >
          Tandai semua sudah dibaca
        </button>
      )}
      {saya.length === 0 && (
        <p className="mt-3 rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-gray-500">
          Belum ada notifikasi.
        </p>
      )}
      {saya.map((n) => (
        <div
          key={n.id}
          className={`mt-2.5 rounded-[10px] border px-4 py-3 ${
            n.dibaca ? "border-gray-200 bg-white" : "border-[#0f766e] bg-[#f0fdfa]"
          }`}
        >
          <p className="text-gray-800">{n.pesan}</p>
          <span className="mt-1 block text-[0.9rem] text-gray-500">{tanggal(n.tanggal)}</span>
        </div>
      ))}
    </section>
  );
}