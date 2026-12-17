import jwt from "jsonwebtoken";
import { cariAkun } from "../utils/akun.js";

export async function wajibMasuk(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const akun = await cariAkun(id);
    if (!akun || akun.status !== "aktif") return res.status(401).json({ pesan: "Sesi tidak valid." });
    req.akun = akun;
    next();
  } catch {
    res.status(401).json({ pesan: "Silakan masuk terlebih dahulu." });
  }
}

export const wajibPeran = (...peran) => (req, res, next) =>
  peran.includes(req.akun.peran) ? next() : res.status(403).json({ pesan: "Tidak punya akses." });