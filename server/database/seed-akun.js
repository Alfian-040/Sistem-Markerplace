import bcrypt from "bcryptjs";
import pool from "../db.js";

const hash = (p) => bcrypt.hash(p, 10);

async function seed() {
  await pool.query("DELETE FROM akun");
  const akun = [
    [1, "Pemilik Marketplace", "pemilik@pasarumkm.id", await hash("pemilik123"), "pemilik", "aktif", null, null, null, null],
    [2, "Sari Wulandari", "sari@dapurbusari.id", await hash("penjual123"), "penjual", "aktif",
      "Dapur Bu Sari", "081234567890", "Jl. Melati No. 5, Yogyakarta", "Camilan dan sambal rumahan."],
    [3, "Joko Santoso", "joko@anyaman.id", await hash("penjual123"), "penjual", "menunggu",
      "Anyaman Pak Joko", "081298765432", "Jl. Pandan No. 12, Klaten", "Kerajinan anyaman pandan."],
    [4, "Budi Pembeli", "budi@mail.com", await hash("pembeli123"), "pembeli", "aktif", null, null, null, null],
  ];
  await pool.query(
    "INSERT INTO akun (id,nama,email,password,peran,status,nama_toko,telepon,alamat,deskripsi) VALUES ?",
    [akun],
  );
  await pool.query("REPLACE INTO pengaturan (kunci,nilai) VALUES ('komisi','5')");
  console.log("Seed selesai: 4 akun.");
  await pool.end();
}

seed().catch((e) => { console.error("Seed gagal:", e.message); process.exit(1); });