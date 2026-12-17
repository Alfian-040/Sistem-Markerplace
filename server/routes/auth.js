import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";
import { cariAkun } from "../utils/akun.js";
import { wajibMasuk } from "../middleware/auth.js";

const r = Router();
const buatToken = (a) => jwt.sign({ id: a.id, peran: a.peran }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Daftar pembeli atau penjual (penjual menunggu persetujuan pemilik)
r.post("/daftar", async (req, res) => {
  try {
    const { nama = "", email = "", password = "", peran, namaToko, telepon, alamat, deskripsi } = req.body;
    const e = {};
    const em = email.trim().toLowerCase();
    if (!nama.trim()) e.nama = "Nama wajib diisi.";
    if (!em) e.email = "Email wajib diisi.";
    else if (!/^\S+@\S+\.\S+$/.test(em)) e.email = "Format email tidak valid.";
    if (password.length < 8) e.password = "Password minimal 8 karakter.";
    if (!["pembeli", "penjual"].includes(peran)) e.peran = "Peran tidak valid.";
    if (peran === "penjual" && !(namaToko || "").trim()) e.namaToko = "Nama toko wajib diisi.";
    if (Object.keys(e).length) return res.status(400).json({ pesan: "Data tidak valid.", errors: e });

    const [ada] = await pool.query("SELECT id FROM akun WHERE email = ?", [em]);
    if (ada.length) return res.status(409).json({ pesan: "Email sudah terdaftar.", errors: { email: "Email sudah terdaftar." } });

    const status = peran === "penjual" ? "menunggu" : "aktif";
    const [hasil] = await pool.query(
      `INSERT INTO akun (nama,email,password,peran,status,nama_toko,telepon,alamat,deskripsi) VALUES (?,?,?,?,?,?,?,?,?)`,
      [nama.trim(), em, await bcrypt.hash(password, 10), peran, status,
       peran === "penjual" ? namaToko.trim() : null, telepon || null, alamat || null, deskripsi || null],
    );
    res.status(201).json({ akun: await cariAkun(hasil.insertId) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal mendaftar." });
  }
});

// Masuk
r.post("/masuk", async (req, res) => {
  try {
    const { email = "", password = "" } = req.body;
    const [rows] = await pool.query("SELECT id, password, status FROM akun WHERE email = ?", [email.trim().toLowerCase()]);
    const a = rows[0];
    if (!a || !(await bcrypt.compare(password, a.password)))
      return res.status(401).json({ pesan: "Email atau password salah." });
    if (a.status === "menunggu") return res.status(403).json({ pesan: "Akun penjual Anda belum disetujui pemilik marketplace." });
    if (a.status === "ditolak") return res.status(403).json({ pesan: "Pendaftaran akun Anda ditolak pemilik marketplace." });
    if (a.status !== "aktif") return res.status(403).json({ pesan: "Akun Anda dinonaktifkan. Hubungi pemilik marketplace." });
    const akun = await cariAkun(a.id);
    res.json({ token: buatToken(akun), akun });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal masuk." });
  }
});

// Siapa yang sedang masuk (dipakai frontend saat halaman dimuat ulang)
r.get("/saya", wajibMasuk, (req, res) => res.json({ akun: req.akun }));

export default r;