import { Router } from "express";
import pool from "../db.js";
import { wajibMasuk, wajibPeran } from "../middleware/auth.js";

const r = Router();

// Mengambil persentase komisi dari MySQL
r.get("/komisi", wajibMasuk, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT nilai FROM pengaturan WHERE kunci = 'komisi'"
    );

    const persen = rows.length ? Number(rows[0].nilai) : 5;

    return res.json({ komisi: persen });
  } catch (error) {
    console.error("Gagal mengambil pengaturan komisi:", error);
    return res.status(500).json({ pesan: "Gagal mengambil pengaturan komisi." });
  }
});

// Hanya pemilik yang boleh mengubah komisi
r.put("/komisi", wajibMasuk, wajibPeran("pemilik"), async (req, res) => {
  try {
    const persen = Number(req.body.persen);

    if (
      String(req.body.persen ?? "").trim() === "" ||
      !Number.isFinite(persen) ||
      persen < 0 ||
      persen > 100
    ) {
      return res.status(400).json({
        pesan: "Komisi harus berupa angka 0 sampai 100.",
      });
    }

    await pool.query(
      `INSERT INTO pengaturan (kunci, nilai)
       VALUES ('komisi', ?)
       ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
      [String(persen)]
    );

    return res.json({
      pesan: "Persentase komisi berhasil disimpan.",
      komisi: persen,
    });
  } catch (error) {
    console.error("Gagal menyimpan pengaturan komisi:", error);
    return res.status(500).json({ pesan: "Gagal menyimpan pengaturan komisi." });
  }
});

export default r;
