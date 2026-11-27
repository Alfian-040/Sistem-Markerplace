import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";

export default function VerifikasiPenjual() {
  const { db, aksi } = useStore();
  const rows = db.akun
    .filter((a) => a.peran === "penjual" && a.status === "menunggu")
    .map((a) => [
      a.namaToko,
      a.nama,
      a.email,
      a.telepon,
      a.alamat,
      <span className="flex flex-wrap items-center gap-2" key="a">
        <button
          type="button"
          onClick={() => aksi.ubahAkun(a.id, { status: "aktif" })}
          className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-3 py-[5px] text-[0.85rem] font-semibold text-white hover:bg-[#115e59]"
        >
          Setujui
        </button>
        <button
          type="button"
          onClick={() =>
            window.confirm("Tolak pendaftaran ini?") &&
            aksi.ubahAkun(a.id, { status: "ditolak" })
          }
          className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
        >
          Tolak
        </button>
      </span>,
    ]);

  return (
    <>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Verifikasi Penjual</h1>
      <Tabel
        heads={["Toko", "Pemilik", "Email", "Telepon", "Alamat", "Aksi"]}
        rows={rows}
        kosong="Tidak ada pendaftaran yang menunggu."
      />
    </>
  );
}