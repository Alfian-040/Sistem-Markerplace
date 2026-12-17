import "dotenv/config";
import mysql from "mysql2/promise";

console.log("Nilai dari .env:", {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  db: process.env.DB_NAME,
  adaPassword: !!process.env.DB_PASSWORD,
});

for (const host of ["127.0.0.1", "localhost"]) {
  try {
    const c = await mysql.createConnection({
      host,
      port: 3307,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectTimeout: 5000,
    });
    const [db] = await c.query("SHOW DATABASES LIKE 'marketplace_umkm'");
    console.log(`host ${host}: TERHUBUNG. Database marketplace_umkm ada? ${db.length > 0 ? "ya" : "TIDAK"}`);
    await c.end();
  } catch (e) {
    console.log(`host ${host}: GAGAL ->`, e.code, e.message);
  }
}