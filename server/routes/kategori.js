import { Router } from "express";
import pool from "../db.js";
import { wajibMasuk, wajibPeran } from "../middleware/auth.js";

const r = Router();

// Membaca semua kategori
r.get("/", async (req, res) => {
  try {
    const [kategori] = await pool.query(
      "SELECT id, nama FROM kategori ORDER BY id ASC"
    );

    res.json({
      kategori: kategori.map((k) => ({
        id: Number(k.id),
        nama: k.nama,
      })),
    });
  } catch (error) {
    res.status(500).json({ pesan: "Gagal mengambil kategori." });
  }
});

// Semua perubahan kategori hanya untuk pemilik
r.use(wajibMasuk, wajibPeran("pemilik"));

// Menambahkan kategori
r.post("/", async (req, res) => {
  try {
    const nama = String(req.body.nama || "").trim();

    if (!nama) {
      return res.status(400).json({ pesan: "Nama kategori wajib diisi." });
    }

    if (nama.length > 100) {
      return res.status(400).json({ pesan: "Nama kategori maksimal 100 karakter." });
    }

    const [ada] = await pool.query(
      "SELECT id FROM kategori WHERE LOWER(nama) = LOWER(?)",
      [nama]
    );

    if (ada.length) {
      return res.status(409).json({ pesan: "Kategori sudah tersedia." });
    }

    const [hasil] = await pool.query(
      "INSERT INTO kategori (nama) VALUES (?)",
      [nama]
    );

    res.status(201).json({
      pesan: "Kategori berhasil ditambahkan.",
      kategori: { id: Number(hasil.insertId), nama },
    });
  } catch (error) {
    res.status(500).json({ pesan: "Gagal menambahkan kategori." });
  }
});

// Mengubah kategori
r.put("/:id", async (req, res) => {
  const koneksi = await pool.getConnection();

  try {
    const id = Number(req.params.id);
    const nama = String(req.body.nama || "").trim();

    if (!Number.isSafeInteger(id) || id <= 0 || !nama) {
      return res.status(400).json({ pesan: "Data kategori tidak valid." });
    }

    if (nama.length > 100) {
      return res.status(400).json({ pesan: "Nama kategori maksimal 100 karakter." });
    }

    await koneksi.beginTransaction();

    const [lama] = await koneksi.query(
      "SELECT nama FROM kategori WHERE id = ? FOR UPDATE",
      [id]
    );

    if (!lama.length) {
      await koneksi.rollback();
      return res.status(404).json({ pesan: "Kategori tidak ditemukan." });
    }

    const [duplikat] = await koneksi.query(
      "SELECT id FROM kategori WHERE LOWER(nama) = LOWER(?) AND id <> ?",
      [nama, id]
    );

    if (duplikat.length) {
      await koneksi.rollback();
      return res.status(409).json({ pesan: "Nama kategori sudah digunakan." });
    }

    await koneksi.query(
      "UPDATE kategori SET nama = ? WHERE id = ?",
      [nama, id]
    );

    await koneksi.query(
      "UPDATE produk SET kategori = ? WHERE kategori = ?",
      [nama, lama[0].nama]
    );

    await koneksi.commit();

    res.json({
      pesan: "Kategori berhasil diperbarui.",
      kategori: { id, nama },
    });
  } catch (error) {
    await koneksi.rollback();
    res.status(500).json({ pesan: "Gagal memperbarui kategori." });
  } finally {
    koneksi.release();
  }
});

// Menghapus kategori jika tidak digunakan produk
r.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ pesan: "ID kategori tidak valid." });
    }

    const [kategori] = await pool.query(
      "SELECT nama FROM kategori WHERE id = ?",
      [id]
    );

    if (!kategori.length) {
      return res.status(404).json({ pesan: "Kategori tidak ditemukan." });
    }

    const [produk] = await pool.query(
      "SELECT id FROM produk WHERE kategori = ? LIMIT 1",
      [kategori[0].nama]
    );

    if (produk.length) {
      return res.status(409).json({
        pesan: "Kategori masih digunakan produk, tidak dapat dihapus.",
      });
    }

    await pool.query("DELETE FROM kategori WHERE id = ?", [id]);

    res.json({ pesan: "Kategori berhasil dihapus." });
  } catch (error) {
    res.status(500).json({ pesan: "Gagal menghapus kategori." });
  }
});

export default r;
