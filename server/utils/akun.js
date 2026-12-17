import pool from "../db.js";

// Nama kolom MySQL diubah ke nama yang dipakai frontend. Password tidak pernah ikut.
export const KOLOM = `id, nama, email, username, peran, status,
  nama_toko AS namaToko, telepon, alamat, deskripsi, gender,
  DATE_FORMAT(tgl_lahir, '%Y-%m-%d') AS tglLahir,
  foto_toko AS fotoToko, foto_akun AS foto,
  kategori_toko AS kategoriToko`;

export async function cariAkun(id) {
  const [rows] = await pool.query(
    `SELECT ${KOLOM} FROM akun WHERE id = ?`,
    [id]
  );

  const akun = rows[0];

  if (!akun) return null;

  try {
    const kategori = JSON.parse(akun.kategoriToko || "[]");
    akun.kategoriToko = Array.isArray(kategori) ? kategori : [];
  } catch {
    akun.kategoriToko = [];
  }

  return akun;
}