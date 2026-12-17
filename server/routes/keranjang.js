
import { Router } from "express";
import pool from "../db.js";
import { wajibMasuk, wajibPeran } from "../middleware/auth.js";

const r = Router();

r.use(wajibMasuk, wajibPeran("pembeli"));

// Mengambil keranjang milik pengguna yang login
r.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT produk_id AS produkId, jumlah
       FROM keranjang
       WHERE user_id = ?`,
      [req.akun.id]
    );

    res.json({
      keranjang: rows.map((i) => ({
        produkId: Number(i.produkId),
        jumlah: Number(i.jumlah),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal mengambil keranjang." });
  }
});

// Menambahkan produk ke keranjang
r.post("/", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const produkId = Number(req.body.produkId);
    const jumlah = Number(req.body.jumlah ?? 1);

    if (!Number.isSafeInteger(produkId) || produkId <= 0 ||
        !Number.isInteger(jumlah) || jumlah <= 0) {
      return res.status(400).json({ pesan: "Data keranjang tidak valid." });
    }

    await connection.beginTransaction();

    const [[produk]] = await connection.query(
      "SELECT stok FROM produk WHERE id = ?",
      [produkId]
    );

    if (!produk) {
      await connection.rollback();
      return res.status(404).json({ pesan: "Produk tidak ditemukan." });
    }

    const [[lama]] = await connection.query(
      "SELECT jumlah FROM keranjang WHERE user_id = ? AND produk_id = ?",
      [req.akun.id, produkId]
    );

    const sudah = Number(lama?.jumlah || 0);
    const baru = Math.min(sudah + jumlah, Number(produk.stok));

    if (baru <= sudah) {
      await connection.rollback();
      return res.status(409).json({
        pesan: "Jumlah di keranjang sudah mencapai stok.",
      });
    }

    await connection.query(
      `INSERT INTO keranjang (user_id, produk_id, jumlah)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE jumlah = VALUES(jumlah)`,
      [req.akun.id, produkId, baru]
    );

    await connection.commit();

    res.json({ pesan: "Produk berhasil ditambahkan ke keranjang.", jumlah: baru });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ pesan: "Gagal menambahkan produk ke keranjang." });
  } finally {
    connection.release();
  }
});

// Mengubah jumlah produk
r.put("/:produkId", async (req, res) => {
  try {
    const produkId = Number(req.params.produkId);
    const jumlah = Number(req.body.jumlah);

    if (!Number.isSafeInteger(produkId) || produkId <= 0 ||
        !Number.isInteger(jumlah) || jumlah < 1) {
      return res.status(400).json({ pesan: "Jumlah produk tidak valid." });
    }

    const [[produk]] = await pool.query(
      "SELECT stok FROM produk WHERE id = ?",
      [produkId]
    );

    if (!produk) {
      return res.status(404).json({ pesan: "Produk tidak ditemukan." });
    }

    if (jumlah > Number(produk.stok)) {
      return res.status(409).json({ pesan: "Jumlah melebihi stok produk." });
    }

    const [hasil] = await pool.query(
      `UPDATE keranjang
       SET jumlah = ?
       WHERE user_id = ? AND produk_id = ?`,
      [jumlah, req.akun.id, produkId]
    );

    if (!hasil.affectedRows) {
      return res.status(404).json({ pesan: "Produk tidak ada di keranjang." });
    }

    res.json({ pesan: "Jumlah produk berhasil diperbarui." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal mengubah jumlah produk." });
  }
});

// Menghapus produk dari keranjang
r.delete("/:produkId", async (req, res) => {
  try {
    const [hasil] = await pool.query(
      `DELETE FROM keranjang
       WHERE user_id = ? AND produk_id = ?`,
      [req.akun.id, req.params.produkId]
    );

    if (!hasil.affectedRows) {
      return res.status(404).json({ pesan: "Produk tidak ada di keranjang." });
    }

    res.json({ pesan: "Produk berhasil dihapus dari keranjang." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal menghapus produk dari keranjang." });
  }
});

export default r;
