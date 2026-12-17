
import { Router } from "express";
import bcrypt from "bcryptjs";
import pool from "../db.js";
import { cariAkun, KOLOM } from "../utils/akun.js";
import { wajibMasuk, wajibPeran } from "../middleware/auth.js";

const r = Router();

// Mengambil daftar penjual aktif untuk Beranda publik.
// Hanya mengirim data yang diperlukan untuk identitas toko.
r.get("/penjual-aktif", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id,
        nama,
        nama_toko AS namaToko,
        peran,
        status
      FROM akun
      WHERE peran = 'penjual' AND status = 'aktif'
      ORDER BY id ASC
    `);

    res.json({
      penjual: rows.map((a) => ({
        ...a,
        id: Number(a.id),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      pesan: "Gagal mengambil daftar penjual aktif.",
    });
  }
});

r.use(wajibMasuk);

// Nama field frontend -> nama kolom MySQL
const BOLEH = {
  nama: "nama",
  username: "username",
  telepon: "telepon",
  alamat: "alamat",
  deskripsi: "deskripsi",
  gender: "gender",
  tglLahir: "tgl_lahir",
  foto: "foto_akun",
  fotoToko: "foto_toko",
  namaToko: "nama_toko",
  kategoriToko: "kategori_toko",
};

// Mengambil daftar pengguna dari MySQL khusus pemilik
r.get("/pengguna", wajibPeran("pemilik"), async (req, res) => {
  try {
    const [akun] = await pool.query(
      `SELECT ${KOLOM} FROM akun ORDER BY id ASC`
    );

    const daftar = akun.map((a) => {
      try {
        const kategori = JSON.parse(a.kategoriToko || "[]");
        a.kategoriToko = Array.isArray(kategori) ? kategori : [];
      } catch {
        a.kategoriToko = [];
      }

      return a;
    });

    res.json({ akun: daftar });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      pesan: "Gagal mengambil daftar pengguna.",
    });
  }
});

// Mengubah profil dan kategori toko
r.put("/profil", async (req, res) => {
  try {
    const set = [];
    const nilai = [];

    for (const [k, kolom] of Object.entries(BOLEH)) {
      if (!(k in req.body)) continue;

      if (k === "namaToko" && req.akun.peran !== "penjual") {
        continue;
      }

      if (k === "kategoriToko" && req.akun.peran !== "penjual") {
        continue;
      }

      let v = req.body[k];

      // Kategori toko disimpan sebagai JSON
      if (k === "kategoriToko") {
        if (!Array.isArray(v)) {
          return res.status(400).json({
            pesan: "Format kategori toko tidak valid.",
          });
        }

        v = JSON.stringify(v);
      } else if (typeof v === "string") {
        v = v.trim();
      }

      set.push(`${kolom} = ?`);
      nilai.push(v === "" ? null : v);
    }

    if (!set.length) {
      return res.json({ akun: await cariAkun(req.akun.id) });
    }

    // Memeriksa username agar tidak digunakan akun lain
    if (req.body.username) {
      const [dobel] = await pool.query(
        `SELECT id FROM akun
         WHERE LOWER(username) = LOWER(?)
         AND id <> ?`,
        [req.body.username.trim(), req.akun.id]
      );

      if (dobel.length) {
        return res.status(409).json({
          pesan: "Username sudah dipakai pengguna lain.",
        });
      }
    }

    // Menyimpan perubahan ke MySQL
    await pool.query(
      `UPDATE akun SET ${set.join(", ")} WHERE id = ?`,
      [...nilai, req.akun.id]
    );

    res.json({
      akun: await cariAkun(req.akun.id),
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      pesan: "Gagal menyimpan profil.",
    });
  }
});

// Mengubah password
r.put("/password", async (req, res) => {
  try {
    const { lama = "", baru = "" } = req.body;

    if (baru.length < 8) {
      return res.status(400).json({
        pesan: "Password baru minimal 8 karakter.",
      });
    }

    const [[a]] = await pool.query(
      "SELECT password FROM akun WHERE id = ?",
      [req.akun.id]
    );

    if (!a || !(await bcrypt.compare(lama, a.password))) {
      return res.status(400).json({
        pesan: "Password saat ini salah.",
      });
    }

    const passwordHash = await bcrypt.hash(baru, 10);

    await pool.query(
      "UPDATE akun SET password = ? WHERE id = ?",
      [passwordHash, req.akun.id]
    );

    res.json({ ok: true });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      pesan: "Gagal mengganti password.",
    });
  }
});


// Memastikan hanya pembeli yang dapat mengelola alamat
const wajibPembeli = (req, res, next) => {
  if (req.akun.peran !== "pembeli") {
    return res.status(403).json({
      pesan: "Hanya pembeli yang dapat mengelola alamat.",
    });
  }

  next();
};

// Mengambil alamat milik pembeli yang sedang login
r.get("/alamat", wajibPembeli, async (req, res) => {
  try {
    const [alamat] = await pool.query(
      `SELECT
        id,
        penerima,
        telepon,
        alamat,
        provinsi,
        kota,
        kecamatan,
        kode_pos AS kodePos,
        jenis,
        pembeli_id AS pembeliId
       FROM alamat
       WHERE pembeli_id = ?
       ORDER BY id DESC`,
      [req.akun.id]
    );

    res.json({ alamat });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      pesan: "Gagal mengambil alamat.",
    });
  }
});

// Menambahkan alamat baru
r.post("/alamat", wajibPembeli, async (req, res) => {
  try {
    const {
      penerima,
      telepon,
      alamat,
      provinsi,
      kota,
      kecamatan,
      kodePos,
      jenis,
    } = req.body;

    if (
      !penerima?.trim() ||
      !telepon?.trim() ||
      !alamat?.trim() ||
      !provinsi?.trim() ||
      !kota?.trim() ||
      !kecamatan?.trim() ||
      !kodePos?.trim()
    ) {
      return res.status(400).json({
        pesan: "Semua kolom alamat wajib diisi.",
      });
    }

    const id =
      Date.now() * 100 + Math.floor(Math.random() * 100);

    await pool.query(
      `INSERT INTO alamat
       (id, penerima, telepon, alamat, provinsi, kota,
        kecamatan, kode_pos, jenis, pembeli_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        penerima.trim(),
        telepon.trim(),
        alamat.trim(),
        provinsi.trim(),
        kota.trim(),
        kecamatan.trim(),
        kodePos.trim(),
        jenis || "Rumah",
        req.akun.id,
      ]
    );

    res.status(201).json({
      pesan: "Alamat berhasil ditambahkan.",
      alamat: {
        id,
        penerima: penerima.trim(),
        telepon: telepon.trim(),
        alamat: alamat.trim(),
        provinsi,
        kota,
        kecamatan,
        kodePos,
        jenis: jenis || "Rumah",
        pembeliId: req.akun.id,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      pesan: "Gagal menambahkan alamat.",
    });
  }
});

// Mengubah alamat milik pembeli
r.put("/alamat/:id", wajibPembeli, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        pesan: "ID alamat tidak valid.",
      });
    }

    const {
      penerima,
      telepon,
      alamat,
      provinsi,
      kota,
      kecamatan,
      kodePos,
      jenis,
    } = req.body;

    if (
      !penerima?.trim() ||
      !telepon?.trim() ||
      !alamat?.trim() ||
      !provinsi?.trim() ||
      !kota?.trim() ||
      !kecamatan?.trim() ||
      !kodePos?.trim()
    ) {
      return res.status(400).json({
        pesan: "Semua kolom alamat wajib diisi.",
      });
    }

    const [hasil] = await pool.query(
      `UPDATE alamat SET
        penerima = ?,
        telepon = ?,
        alamat = ?,
        provinsi = ?,
        kota = ?,
        kecamatan = ?,
        kode_pos = ?,
        jenis = ?
       WHERE id = ? AND pembeli_id = ?`,
      [
        penerima.trim(),
        telepon.trim(),
        alamat.trim(),
        provinsi.trim(),
        kota.trim(),
        kecamatan.trim(),
        kodePos.trim(),
        jenis || "Rumah",
        id,
        req.akun.id,
      ]
    );

    if (!hasil.affectedRows) {
      return res.status(404).json({
        pesan: "Alamat tidak ditemukan.",
      });
    }

    res.json({
      pesan: "Alamat berhasil diperbarui.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      pesan: "Gagal memperbarui alamat.",
    });
  }
});

// Menghapus alamat milik pembeli
r.delete("/alamat/:id", wajibPembeli, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        pesan: "ID alamat tidak valid.",
      });
    }

    const [hasil] = await pool.query(
      `DELETE FROM alamat
       WHERE id = ? AND pembeli_id = ?`,
      [id, req.akun.id]
    );

    if (!hasil.affectedRows) {
      return res.status(404).json({
        pesan: "Alamat tidak ditemukan.",
      });
    }

    res.json({
      pesan: "Alamat berhasil dihapus.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      pesan: "Gagal menghapus alamat.",
    });
  }
});




// Mengubah status aktif/nonaktif pengguna khusus pemilik marketplace
r.patch("/pengguna/:id/status", wajibPeran("pemilik"), async (req, res) => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;

    if (!/^\d+$/.test(id) || id === "0") {
      return res.status(400).json({ pesan: "ID pengguna tidak valid." });
    }

    if (!["aktif", "nonaktif"].includes(status)) {
      return res.status(400).json({ pesan: "Status pengguna tidak valid." });
    }

    if (id === String(req.akun.id)) {
      return res.status(400).json({ pesan: "Status akun pemilik tidak dapat diubah." });
    }

    const [hasil] = await pool.query(
      "UPDATE akun SET status = ? WHERE id = ? AND peran <> 'pemilik' AND status IN ('aktif', 'nonaktif')",
      [status, id]
    );

    if (!hasil.affectedRows) {
      const [akun] = await pool.query(
        "SELECT id FROM akun WHERE id = ?",
        [id]
      );

      if (!akun.length) {
        return res.status(404).json({ pesan: "Pengguna tidak ditemukan." });
      }

      return res.status(403).json({
        pesan: "Status akun ini tidak dapat diubah melalui menu ini."
      });
    }

    res.json({
      pesan: `Pengguna berhasil ${status === "aktif" ? "diaktifkan" : "dinonaktifkan"}.`,
      status
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ pesan: "Gagal mengubah status pengguna." });
  }
});

// Menghapus pengguna khusus pemilik marketplace
r.delete("/pengguna/:id", wajibPeran("pemilik"), async (req, res) => {
  let koneksi;

  try {
    const id = String(req.params.id);

    if (!/^\d+$/.test(id) || id === "0") {
      return res.status(400).json({ pesan: "ID pengguna tidak valid." });
    }

    if (id === String(req.akun.id)) {
      return res.status(400).json({ pesan: "Akun pemilik tidak dapat dihapus." });
    }

    koneksi = await pool.getConnection();
    await koneksi.beginTransaction();

    const [akun] = await koneksi.query(
      "SELECT id, peran FROM akun WHERE id = ? FOR UPDATE",
      [id]
    );

    if (!akun.length) {
      await koneksi.rollback();
      return res.status(404).json({ pesan: "Pengguna tidak ditemukan." });
    }

    if (akun[0].peran === "pemilik") {
      await koneksi.rollback();
      return res.status(403).json({ pesan: "Akun pemilik tidak dapat dihapus." });
    }

    const [pesanan] = await koneksi.query(
      "SELECT COUNT(*) AS jumlah FROM pesanan WHERE pembeli_id = ? OR penjual_id = ?",
      [id, id]
    );

    if (Number(pesanan[0].jumlah) > 0) {
      await koneksi.query(
        "UPDATE akun SET status = 'nonaktif' WHERE id = ?",
        [id]
      );

      await koneksi.commit();

      return res.json({
        aksi: "nonaktif",
        pesan: "Pengguna memiliki riwayat pesanan. Akun dinonaktifkan agar riwayat transaksi tetap terjaga."
      });
    }

    // Bersihkan keranjang milik pengguna.
    await koneksi.query(
      "DELETE FROM keranjang WHERE user_id = ?",
      [id]
    );

    // Bersihkan keranjang pembeli yang merujuk produk milik penjual ini.
    await koneksi.query(
      `DELETE FROM keranjang
       WHERE produk_id IN (
         SELECT id FROM produk WHERE penjual_id = ?
       )`,
      [id]
    );

    await koneksi.query("DELETE FROM alamat WHERE pembeli_id = ?", [id]);
    await koneksi.query("DELETE FROM notifikasi WHERE user_id = ?", [id]);
    await koneksi.query("DELETE FROM produk WHERE penjual_id = ?", [id]);
    await koneksi.query("DELETE FROM akun WHERE id = ?", [id]);

    await koneksi.commit();

    res.json({
      aksi: "hapus",
      pesan: "Pengguna berhasil dihapus."
    });
  } catch (err) {
    if (koneksi) await koneksi.rollback();
    console.error(err);
    res.status(500).json({ pesan: "Gagal menghapus pengguna." });
  } finally {
    if (koneksi) koneksi.release();
  }
});

export default r;
