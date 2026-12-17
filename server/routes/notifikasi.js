
import { Router } from "express";
import pool from "../db.js";
import { wajibMasuk } from "../middleware/auth.js";

const r = Router();

// Mengambil notifikasi milik akun yang sedang login
r.get("/", wajibMasuk, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, user_id, pesan, pesanan_id, dibaca, tanggal
       FROM notifikasi
       WHERE user_id = ?
       ORDER BY id DESC`,
      [req.akun.id]
    );

    res.json(rows);
  } catch (e) {
    res.status(500).json({ pesan: e.message });
  }
});

// Menandai semua notifikasi milik akun sebagai sudah dibaca
r.put("/baca-semua", wajibMasuk, async (req, res) => {
  try {
    await pool.query(
      "UPDATE notifikasi SET dibaca = 1 WHERE user_id = ?",
      [req.akun.id]
    );

    res.json({ pesan: "Semua notifikasi sudah dibaca." });
  } catch (e) {
    res.status(500).json({ pesan: e.message });
  }
});

export default r;
