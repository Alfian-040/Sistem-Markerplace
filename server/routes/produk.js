
import { Router } from "express";
import pool from "../db.js";
import { wajibMasuk, wajibPeran } from "../middleware/auth.js";

const r = Router();

// Mengubah foto dari MySQL menjadi array
function ubahFoto(foto) {
  if (!foto) return [];

  try {
    const hasil = JSON.parse(foto);
    return Array.isArray(hasil) ? hasil : [hasil];
  } catch {
    return [foto];
  }
}

// Mengambil seluruh produk dari MySQL
r.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id,
        nama,
        kategori,
        kategori_toko AS kategoriToko,
        harga,
        stok,
        berat,
        kondisi,
        deskripsi,
        foto,
        penjual_id AS penjualId
      FROM produk
      ORDER BY id DESC
    `);

    const produk = rows.map((p) => ({
      ...p,
      id: Number(p.id),
      penjualId: Number(p.penjualId),
      harga: Number(p.harga),
      stok: Number(p.stok),
      foto: ubahFoto(p.foto),
    }));

    res.json({ produk });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal mengambil data produk." });
  }
});

// Semua proses berikutnya hanya untuk penjual yang sudah login
r.use(wajibMasuk, wajibPeran("penjual"));

// Menambahkan produk baru
r.post("/", async (req, res) => {
  try {
    const {
      nama,
      kategori,
      kategoriToko,
      harga,
      stok,
      berat,
      kondisi,
      deskripsi,
      foto,
    } = req.body;

    if (!nama || !kategori || Number(harga) <= 0 ||
        !Number.isInteger(Number(stok)) || Number(stok) < 0) {
      return res.status(400).json({
        pesan: "Data produk belum lengkap atau tidak valid.",
      });
    }

    const id = Date.now() * 100 + Math.floor(Math.random() * 100);

    await pool.query(
      `INSERT INTO produk
      (id, nama, kategori, kategori_toko, harga, stok, berat,
       kondisi, deskripsi, foto, penjual_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        nama.trim(),
        kategori,
        kategoriToko || null,
        Number(harga),
        Number(stok),
        berat || null,
        kondisi || "Baru",
        deskripsi || null,
        JSON.stringify(Array.isArray(foto) ? foto : []),
        req.akun.id,
      ]
    );

    res.status(201).json({ pesan: "Produk berhasil ditambahkan." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal menambahkan produk." });
  }
});

// Mengedit produk milik penjual yang sedang login
r.put("/:id", async (req, res) => {
  try {
    const {
      nama,
      kategori,
      kategoriToko,
      harga,
      stok,
      berat,
      kondisi,
      deskripsi,
      foto,
    } = req.body;

    if (!nama || !kategori || Number(harga) <= 0 ||
        !Number.isInteger(Number(stok)) || Number(stok) < 0) {
      return res.status(400).json({
        pesan: "Data produk belum lengkap atau tidak valid.",
      });
    }

    const [hasil] = await pool.query(
      `UPDATE produk SET
        nama = ?,
        kategori = ?,
        kategori_toko = ?,
        harga = ?,
        stok = ?,
        berat = ?,
        kondisi = ?,
        deskripsi = ?,
        foto = ?
      WHERE id = ? AND penjual_id = ?`,
      [
        nama.trim(),
        kategori,
        kategoriToko || null,
        Number(harga),
        Number(stok),
        berat || null,
        kondisi || "Baru",
        deskripsi || null,
        JSON.stringify(Array.isArray(foto) ? foto : []),
        req.params.id,
        req.akun.id,
      ]
    );

    if (!hasil.affectedRows) {
      return res.status(404).json({
        pesan: "Produk tidak ditemukan atau bukan milik Anda.",
      });
    }

    res.json({ pesan: "Produk berhasil diperbarui." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal memperbarui produk." });
  }
});

// Menghapus produk milik penjual yang sedang login
r.delete("/:id", async (req, res) => {
  try {
    const [diKeranjang] = await pool.query(
      "SELECT produk_id FROM keranjang WHERE produk_id = ? LIMIT 1",
      [req.params.id]
    );

    if (diKeranjang.length) {
      return res.status(409).json({
        pesan: "Produk masih ada di keranjang pembeli sehingga belum bisa dihapus.",
      });
    }

    const [hasil] = await pool.query(
      "DELETE FROM produk WHERE id = ? AND penjual_id = ?",
      [req.params.id, req.akun.id]
    );

    if (!hasil.affectedRows) {
      return res.status(404).json({
        pesan: "Produk tidak ditemukan atau bukan milik Anda.",
      });
    }

    res.json({ pesan: "Produk berhasil dihapus." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal menghapus produk." });
  }
});

export default r;
