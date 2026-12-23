import { Router } from "express";
import pool from "../db.js";
import { wajibMasuk, wajibPeran } from "../middleware/auth.js";

const r = Router();

// ==========================================
// ROUTE KHUSUS PENJUAL
// ==========================================

// Mengambil pesanan masuk milik penjual yang login
r.get(
  "/penjual",
  wajibMasuk,
  wajibPeran("penjual"),
  async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT
          id,
          pembeli_id AS pembeliId,
          penjual_id AS penjualId,
          items,
          total,
          alamat,
          status,
          dibayar,
          metode_pembayaran AS metodePembayaran,
          tanggal,
          resi,
          komisi_persen AS komisiPersen,
          komisi,
          bersih
        FROM pesanan
        WHERE penjual_id = ?
        ORDER BY tanggal DESC`,
        [req.akun.id]
      );

      const pesanan = rows.map((p) => {
        let items = [];

        try {
          items = JSON.parse(p.items || "[]");
        } catch {
          items = [];
        }

        return {
          ...p,
          id: Number(p.id),
          pembeliId: Number(p.pembeliId),
          penjualId: Number(p.penjualId),
          items,
          total: Number(p.total),
          dibayar: Boolean(p.dibayar),
          komisiPersen:
            p.komisiPersen === null
              ? null
              : Number(p.komisiPersen),
          komisi:
            p.komisi === null ? null : Number(p.komisi),
          bersih:
            p.bersih === null ? null : Number(p.bersih),
        };
      });

      res.json({ pesanan });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        pesan: "Gagal mengambil pesanan masuk.",
      });
    }
  }
);

// Penjual menerima pesanan
r.put(
  "/:id/terima",
  wajibMasuk,
  wajibPeran("penjual"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          pesan: "ID pesanan tidak valid.",
        });
      }

      const [hasil] = await pool.query(
        `UPDATE pesanan
         SET status = ?
         WHERE id = ?
           AND penjual_id = ?
           AND status = ?
           AND (dibayar = 1 OR metode_pembayaran = 'COD')`,
        [
          "diproses",
          id,
          req.akun.id,
          "menunggu_konfirmasi",
        ]
      );

      if (!hasil.affectedRows) {
        return res.status(404).json({
          pesan: "Pesanan tidak ditemukan atau sudah diproses.",
        });
      }

      res.json({
        pesan: "Pesanan berhasil diterima.",
        id,
        status: "diproses",
      });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        pesan: "Gagal menerima pesanan.",
      });
    }
  }
);

// Penjual mengirim pesanan dan menyimpan nomor resi
r.put(
  "/:id/kirim",
  wajibMasuk,
  wajibPeran("penjual"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const resi = String(req.body.resi || "").trim();

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          pesan: "ID pesanan tidak valid.",
        });
      }

      if (!resi) {
        return res.status(400).json({
          pesan: "Nomor resi wajib diisi.",
        });
      }

      const [hasil] = await pool.query(
        `UPDATE pesanan
         SET resi = ?, status = 'dalam_pengiriman'
         WHERE id = ?
           AND penjual_id = ?
           AND status = 'diproses'`,
        [resi, id, req.akun.id]
      );

      if (hasil.affectedRows === 0) {
        return res.status(404).json({
          pesan: "Pesanan tidak ditemukan atau belum dapat dikirim.",
        });
      }

      return res.json({
        pesan: "Pesanan berhasil dikirim.",
        id,
        resi,
        status: "dalam_pengiriman",
      });
    } catch (error) {
      console.error("Gagal mengirim pesanan:", error);

      return res.status(500).json({
        pesan: "Terjadi kesalahan saat mengirim pesanan.",
      });
    }
  }
);

// Pembeli mengonfirmasi pesanan telah diterima
r.put(
  "/:id/selesai",
  wajibMasuk,
  wajibPeran("pembeli"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          pesan: "ID pesanan tidak valid.",
        });
      }

      const [hasil] = await pool.query(
        `UPDATE pesanan
         SET
           komisi_persen = COALESCE(komisi_persen, 5),
           komisi = ROUND(total * COALESCE(komisi_persen, 5) / 100),
           bersih = total - ROUND(total * COALESCE(komisi_persen, 5) / 100),
           dibayar = CASE
             WHEN metode_pembayaran = 'COD' THEN 1
             ELSE dibayar
           END,
           status = 'selesai'
         WHERE id = ?
           AND pembeli_id = ?
           AND status = 'dalam_pengiriman'`,
        [id, req.akun.id]
      );

      if (hasil.affectedRows === 0) {
        return res.status(404).json({
          pesan: "Pesanan tidak ditemukan atau belum dapat diselesaikan.",
        });
      }

      return res.json({
        pesan: "Pesanan berhasil diselesaikan. Terima kasih sudah berbelanja.",
        id,
        status: "selesai",
      });
    } catch (error) {
      console.error("Gagal menyelesaikan pesanan:", error);

      return res.status(500).json({
        pesan: "Terjadi kesalahan saat menyelesaikan pesanan.",
      });
    }
  }
);

// ==========================================
// ROUTE KHUSUS PEMILIK
// ==========================================

// Mengambil seluruh transaksi untuk monitoring pemilik
r.get(
  "/pemilik",
  wajibMasuk,
  wajibPeran("pemilik"),
  async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT
          id,
          pembeli_id AS pembeliId,
          penjual_id AS penjualId,
          items,
          total,
          alamat,
          status,
          dibayar,
          metode_pembayaran AS metodePembayaran,
          tanggal,
          resi,
          komisi_persen AS komisiPersen,
          komisi,
          bersih
        FROM pesanan
        ORDER BY tanggal DESC`
      );

      const pesanan = rows.map((p) => {
        let items = [];

        try {
          items = JSON.parse(p.items || "[]");
        } catch {
          items = [];
        }

        return {
          ...p,
          id: Number(p.id),
          pembeliId: Number(p.pembeliId),
          penjualId: Number(p.penjualId),
          items,
          total: Number(p.total),
          dibayar: Boolean(p.dibayar),
          komisiPersen:
            p.komisiPersen === null
              ? null
              : Number(p.komisiPersen),
          komisi:
            p.komisi === null ? null : Number(p.komisi),
          bersih:
            p.bersih === null ? null : Number(p.bersih),
        };
      });

      res.json({ pesanan });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        pesan: "Gagal mengambil seluruh transaksi.",
      });
    }
  }
);

// ==========================================
// ROUTE KHUSUS PEMBELI
// ==========================================

r.use(wajibMasuk, wajibPeran("pembeli"));

// Mengambil riwayat pesanan milik pembeli yang login
r.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        id,
        pembeli_id AS pembeliId,
        penjual_id AS penjualId,
        items,
        total,
        alamat,
        status,
        dibayar,
        metode_pembayaran AS metodePembayaran,
        tanggal,
        resi,
        komisi_persen AS komisiPersen,
        komisi,
        bersih
      FROM pesanan
      WHERE pembeli_id = ?
      ORDER BY tanggal DESC`,
      [req.akun.id]
    );

    const pesanan = rows.map((p) => {
      let items = [];

      try {
        items = JSON.parse(p.items || "[]");
      } catch {
        items = [];
      }

      return {
        ...p,
        id: Number(p.id),
        pembeliId: Number(p.pembeliId),
        penjualId: Number(p.penjualId),
        items,
        total: Number(p.total),
        dibayar: Boolean(p.dibayar),
        komisiPersen:
          p.komisiPersen === null
            ? null
            : Number(p.komisiPersen),
        komisi:
          p.komisi === null ? null : Number(p.komisi),
        bersih:
          p.bersih === null ? null : Number(p.bersih),
      };
    });

    res.json({ pesanan });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      pesan: "Gagal mengambil riwayat pesanan.",
    });
  }
});

// Mengonfirmasi pembayaran oleh pembeli
r.put("/:id/bayar", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        pesan: "ID pesanan tidak valid.",
      });
    }

    const [hasil] = await pool.query(
      `UPDATE pesanan
       SET status = ?, dibayar = 1
       WHERE id = ?
         AND pembeli_id = ?
         AND status = ?
         AND metode_pembayaran IN ('BCA', 'BNI', 'BRI')`,
      [
        "menunggu_konfirmasi",
        id,
        req.akun.id,
        "menunggu_pembayaran",
      ]
    );

    if (!hasil.affectedRows) {
      return res.status(404).json({
        pesan: "Pesanan tidak ditemukan atau sudah diproses.",
      });
    }

    res.json({
      pesan: "Pembayaran berhasil dikonfirmasi.",
      id,
      status: "menunggu_konfirmasi",
      dibayar: true,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      pesan: "Gagal mengonfirmasi pembayaran.",
    });
  }
});

// Membuat pesanan
r.post("/", async (req, res) => {
  const connection = await pool.getConnection();
  let transaksi = false;

  try {
    const {
      alamatId,
      items = [],
      langsung = false,
      hapusDariKeranjang = true,
      metodePembayaran,
    } = req.body;

    const metodeValid = ["BCA", "BNI", "BRI", "COD"];

    if (!metodeValid.includes(metodePembayaran)) {
      return res.status(400).json({
        pesan: "Metode pembayaran tidak valid.",
      });
    }

    if (!alamatId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        pesan: "Alamat dan produk pesanan wajib diisi.",
      });
    }

    // Validasi alamat milik pembeli yang sedang login
    const [[alamat]] = await connection.query(
      `SELECT * FROM alamat
       WHERE id = ? AND pembeli_id = ?`,
      [alamatId, req.akun.id]
    );

    if (!alamat) {
      return res.status(404).json({
        pesan: "Alamat pengiriman tidak ditemukan.",
      });
    }

    await connection.beginTransaction();
    transaksi = true;

    // Simpan snapshot persentase komisi saat checkout
    const [[pengaturanKomisi]] = await connection.query(
      "SELECT nilai FROM pengaturan WHERE kunci = 'komisi'"
    );

    const komisiPersen = pengaturanKomisi
      ? Number(pengaturanKomisi.nilai)
      : 5;

    if (
      !Number.isFinite(komisiPersen) ||
      komisiPersen < 0 ||
      komisiPersen > 100
    ) {
      throw new Error("Pengaturan komisi di database tidak valid.");
    }

    const grup = {};
    const produkDipesan = [];

    // Periksa produk dan stok dari database
    for (const item of items) {
      const produkId = Number(item.produkId);
      const jumlah = Number(item.jumlah);

      if (
        !Number.isSafeInteger(produkId) ||
        produkId <= 0 ||
        !Number.isInteger(jumlah) ||
        jumlah <= 0
      ) {
        throw new Error(
          "Data produk atau jumlah pesanan tidak valid."
        );
      }

      const [[produk]] = await connection.query(
        `SELECT id, nama, harga, stok, penjual_id
         FROM produk
         WHERE id = ?
         FOR UPDATE`,
        [produkId]
      );

      if (!produk) {
        throw new Error("Produk tidak ditemukan.");
      }

      if (Number(produk.stok) < jumlah) {
        throw new Error(
          `Stok produk ${produk.nama} tidak mencukupi.`
        );
      }

      const penjualId = Number(produk.penjual_id);

      if (!grup[penjualId]) {
        grup[penjualId] = [];
      }

      grup[penjualId].push({
        produkId: Number(produk.id),
        nama: produk.nama,
        harga: Number(produk.harga),
        jumlah,
      });

      produkDipesan.push({ produkId, jumlah });
    }

    // Buat pesanan berdasarkan masing-masing penjual
    const ids = [];

    for (const [penjualId, daftarItem] of Object.entries(grup)) {
      const total = daftarItem.reduce(
        (hasil, item) =>
          hasil + item.harga * item.jumlah,
        0
      );

      const id =
        Date.now() * 100 +
        Math.floor(Math.random() * 100);

      const alamatLengkap = [
        alamat.penerima,
        alamat.telepon,
        alamat.alamat,
        alamat.kecamatan,
        alamat.kota,
        alamat.provinsi,
        alamat.kode_pos,
      ]
        .filter(Boolean)
        .join(", ");

      const statusAwal =
        metodePembayaran === "COD"
          ? "menunggu_konfirmasi"
          : "menunggu_pembayaran";

      await connection.query(
        `INSERT INTO pesanan
          (id, pembeli_id, penjual_id, items, total,
           alamat, status, dibayar, metode_pembayaran,
           tanggal, resi, komisi_persen, komisi, bersih)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          req.akun.id,
          Number(penjualId),
          JSON.stringify(daftarItem),
          total,
          alamatLengkap,
          statusAwal,
          0,
          metodePembayaran,
          new Date().toISOString(),
          null,
          komisiPersen,
          null,
          null,
        ]
      );

      ids.push(id);
    }

    // Kurangi stok produk
    for (const item of produkDipesan) {
      await connection.query(
        `UPDATE produk
         SET stok = stok - ?
         WHERE id = ?`,
        [item.jumlah, item.produkId]
      );
    }

    // Hapus produk dari keranjang jika diperlukan
    if (!langsung || hapusDariKeranjang) {
      for (const item of produkDipesan) {
        await connection.query(
          `DELETE FROM keranjang
           WHERE user_id = ? AND produk_id = ?`,
          [req.akun.id, item.produkId]
        );
      }
    }

    await connection.commit();
    transaksi = false;

    res.status(201).json({
      pesan: "Pesanan berhasil dibuat.",
      ids,
      metodePembayaran,
      status: metodePembayaran === "COD"
        ? "menunggu_konfirmasi"
        : "menunggu_pembayaran",
    });
  } catch (err) {
    if (transaksi) {
      await connection.rollback();
    }

    console.error(err);

    res.status(400).json({
      pesan: err.message || "Gagal membuat pesanan.",
    });
  } finally {
    connection.release();
  }
});

export default r;
