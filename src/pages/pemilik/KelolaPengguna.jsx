import Tabel from "../../components/common/Tabel";
import { useStore } from "../../context/Store";

export default function KelolaPengguna() {
  const { db, aksi } = useStore();

  const rows = db.akun
    .filter((a) => a.peran !== "pemilik")
    .map((a) => [
      a.nama,
      a.email,
      a.peran,
      a.status,
      <span className="flex flex-wrap items-center gap-2" key="a">
        {/* Akun "menunggu" atau "ditolak" diatur lewat menu Verifikasi Penjual */}
        {(a.status === "aktif" || a.status === "nonaktif") && (
          <button
            type="button"
            onClick={async () => {
              const statusBaru = a.status === "aktif" ? "nonaktif" : "aktif";
              const hasil = await aksi.ubahAkun(a.id, { status: statusBaru });
              window.alert(hasil?.pesan || "Status pengguna berhasil diperbarui.");
            }}
            className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
          >
            {a.status === "aktif" ? "Nonaktifkan" : "Aktifkan"}
          </button>
        )}
        <button
          type="button"
          onClick={async () => {
            if (!window.confirm("Hapus pengguna ini?")) return;

            const hasil = await aksi.hapusAkun(a.id);
            window.alert(hasil?.pesan || "Proses penghapusan selesai.");
          }}
          className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
        >
          Hapus
        </button>
      </span>,
    ]);

  return (
    <>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Kelola Pengguna</h1>
      <p className="mb-2.5 text-[0.9rem] text-gray-500">
        Pengguna mendaftar sendiri lewat halaman Daftar. Pemilik hanya dapat
        menonaktifkan, mengaktifkan, atau menghapus akun.
      </p>
      <Tabel
        heads={["Nama", "Email", "Role", "Status", "Aksi"]}
        rows={rows}
        kosong="Belum ada pengguna."
      />
    </>
  );
}