import "dotenv/config";
import express from "express";
import cors from "cors";
import { cekKoneksi } from "./db.js";
import auth from "./routes/auth.js";
import akun from "./routes/akun.js";
import produk from "./routes/produk.js";
import keranjang from "./routes/keranjang.js";
import pesanan from "./routes/pesanan.js";
import notifikasi from "./routes/notifikasi.js";
import kategori from "./routes/kategori.js";
import pengaturan from "./routes/pengaturan.js";

const app = express();

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
}));

app.use(express.json({ limit: "5mb" })); // foto disimpan sebagai base64

// Pemeriksaan server
app.get("/api/health", (req, res) => res.json({ ok: true }));

// Route API
app.use("/api/auth", auth);
app.use("/api/akun", akun);
app.use("/api/produk", produk);
app.use("/api/keranjang", keranjang);
app.use("/api/pesanan", pesanan);
app.use("/api/notifikasi", notifikasi);
app.use("/api/kategori", kategori);
app.use("/api/pengaturan", pengaturan);


// Menjalankan server
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server aktif di http://localhost:${PORT}`);

  try {
    await cekKoneksi();
  } catch (e) {
    console.error("Database gagal terhubung:", e.message);
  }
});
