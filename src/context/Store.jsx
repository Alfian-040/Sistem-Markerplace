
import { api } from "../services/api";
import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { KOMISI_AWAL, hitungKomisi } from "../utils/komisi";

const KEY_TOKEN = "pasarumkm-token-v3";

const awal = {
  akun: [],
  kategori: [],
  produk: [],
  alamat: [],
  pesanan: [],
  notif: [],
  keranjang: {},
  pengaturan: { komisi: KOMISI_AWAL },
};



let seq = 0;
const uid = () => Date.now() * 100 + (seq++ % 100);
const sekarang = () => new Date().toISOString();

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [db, setDb] = useState(awal);
  const [userId, setUserId] = useState(null);
  const [sesiSiap, setSesiSiap] = useState(false);

  // true sesaat setelah tombol Keluar ditekan
  const [baruKeluar, setBaruKeluar] = useState(false);

  const lokasi = useLocation();

  // Notifikasi singkat (toast)
  const [toast, setToast] = useState(null);

  const tampilToast = (pesan, jenis = "sukses") =>
    setToast({ id: uid(), pesan, jenis });

  // Menghilangkan notifikasi otomatis setelah 3 detik
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Memulihkan akun login dari MySQL menggunakan JWT
  useEffect(() => {
    let aktif = true;

    async function pulihkanSesi() {
      try {
        const token = localStorage.getItem(KEY_TOKEN);

        if (!token) {
          if (aktif) setUserId(null);
          return;
        }

        const hasil = await api("/auth/saya");

        if (aktif && hasil.akun) {
          setUserId(Number(hasil.akun.id));
          setDb((d) => ({
            ...d,
            akun: [
              ...d.akun.filter(
                (a) => Number(a.id) !== Number(hasil.akun.id)
              ),
              hasil.akun,
            ],
          }));
        }
      } catch (error) {
        console.error("Gagal memulihkan sesi:", error.message);
        if (aktif) {
          localStorage.removeItem(KEY_TOKEN);
          setUserId(null);
        }
      } finally {
        if (aktif) setSesiSiap(true);
      }
    }

    pulihkanSesi();

    return () => {
      aktif = false;
    };
  }, []);

  // Mengambil penjual aktif untuk menampilkan produk di Beranda
  useEffect(() => {
    let aktif = true;

    async function muatPenjualAktif() {
      try {
        const hasil = await api("/akun/penjual-aktif");

        if (aktif && Array.isArray(hasil.penjual)) {
          setDb((d) => {
            const akunMap = new Map(
              d.akun.map((a) => [Number(a.id), a])
            );

            hasil.penjual.forEach((a) => {
              const id = Number(a.id);

              akunMap.set(id, {
                ...akunMap.get(id),
                ...a,
                id,
              });
            });

            return {
              ...d,
              akun: [...akunMap.values()],
            };
          });
        }
      } catch (error) {
        console.error(
          "Gagal mengambil daftar penjual aktif:",
          error.message
        );
      }
    }

    muatPenjualAktif();

    return () => {
      aktif = false;
    };
  }, []);

  // Mengambil pengaturan komisi dari MySQL
  useEffect(() => {
    if (!userId) return;

    let aktif = true;

    async function muatPengaturan() {
      try {
        const hasil = await api("/pengaturan/komisi");

        if (aktif && Number.isFinite(Number(hasil.komisi))) {
          setDb((d) => ({
            ...d,
            pengaturan: {
              ...d.pengaturan,
              komisi: Number(hasil.komisi),
            },
          }));
        }
      } catch (error) {
        console.error("Gagal mengambil pengaturan komisi:", error.message);
      }
    }

    muatPengaturan();

    return () => {
      aktif = false;
    };
  }, [userId]);

  // Mengambil seluruh daftar pengguna dari MySQL khusus pemilik
  const akunLogin = db.akun.find(
    (a) => Number(a.id) === Number(userId)
  );
  const pemilikLogin = akunLogin?.peran === "pemilik";

  useEffect(() => {
    if (!userId || !pemilikLogin) return;

    let aktif = true;

    async function muatDaftarPengguna() {
      try {
        const hasil = await api("/akun/pengguna");

        if (aktif && Array.isArray(hasil.akun)) {
          setDb((d) => ({
            ...d,
            akun: hasil.akun,
          }));

          console.log(
            "Daftar pengguna berhasil dimuat dari MySQL:",
            hasil.akun.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil daftar pengguna dari MySQL:",
          error.message
        );
      }
    }

    muatDaftarPengguna();

    return () => {
      aktif = false;
    };
  }, [userId, pemilikLogin]);

  // Mengambil riwayat pesanan pembeli dari MySQL
  useEffect(() => {
    if (!userId) return;

    const akunLogin = db.akun.find(
      (a) => Number(a.id) === Number(userId)
    );

    if (akunLogin?.peran !== "pembeli") return;

    let aktif = true;

    async function muatPesananPembeli() {
      try {
        const hasil = await api("/pesanan");

        if (aktif && Array.isArray(hasil.pesanan)) {
          setDb((d) => ({
            ...d,
            pesanan: [
              ...d.pesanan.filter(
                (p) => Number(p.pembeliId) !== Number(userId)
              ),
              ...hasil.pesanan,
            ],
          }));

          console.log(
            "Pesanan pembeli berhasil dimuat dari MySQL:",
            hasil.pesanan.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil pesanan pembeli:",
          error.message
        );
      }
    }

    muatPesananPembeli();

    return () => {
      aktif = false;
    };
  }, [userId, db.akun]);

  // Mengambil alamat pembeli dari MySQL
  useEffect(() => {
    if (!userId) return;

    const akunLogin = db.akun.find(
      (a) => Number(a.id) === Number(userId)
    );

    if (akunLogin?.peran !== "pembeli") return;

    let aktif = true;

    async function muatAlamatPembeli() {
      try {
        const hasil = await api("/akun/alamat");

        if (aktif && Array.isArray(hasil.alamat)) {
          setDb((d) => ({
            ...d,
            alamat: [
              ...d.alamat.filter(
                (a) => Number(a.pembeliId) !== Number(userId)
              ),
              ...hasil.alamat.map((a) => ({
                ...a,
                id: Number(a.id),
                pembeliId: Number(a.pembeliId),
              })),
            ],
          }));

          console.log(
            "Alamat pembeli berhasil dimuat dari MySQL:",
            hasil.alamat.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil alamat pembeli:",
          error.message
        );
      }
    }

    muatAlamatPembeli();

    return () => {
      aktif = false;
    };
  }, [userId, db.akun]);


  // Mengambil pesanan masuk penjual dari MySQL
  useEffect(() => {
    if (!userId) return;

    const akunLogin = db.akun.find(
      (a) => Number(a.id) === Number(userId)
    );

    if (akunLogin?.peran !== "penjual") return;

    let aktif = true;

    async function muatPesananPenjual() {
      try {
        const hasil = await api("/pesanan/penjual");

        if (aktif && Array.isArray(hasil.pesanan)) {
          setDb((d) => ({
            ...d,
            pesanan: [
              ...d.pesanan.filter(
                (p) => Number(p.penjualId) !== Number(userId)
              ),
              ...hasil.pesanan,
            ],
          }));

          console.log(
            "Pesanan penjual berhasil dimuat dari MySQL:",
            hasil.pesanan.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil pesanan penjual:",
          error.message
        );
      }
    }

    muatPesananPenjual();

    return () => {
      aktif = false;
    };
  }, [userId, db.akun]);

  // Mengambil seluruh transaksi pemilik dari MySQL
  useEffect(() => {
    if (!userId) return;

    const akunLogin = db.akun.find(
      (a) => Number(a.id) === Number(userId)
    );

    console.log("Role akun yang login:", akunLogin?.peran);

    if (akunLogin?.peran !== "pemilik") return;

    let aktif = true;

    async function muatPesananPemilik() {
      try {
        const hasil = await api("/pesanan/pemilik");

        if (aktif && Array.isArray(hasil.pesanan)) {
          setDb((d) => ({
            ...d,
            pesanan: hasil.pesanan,
          }));

          console.log(
            "Seluruh transaksi pemilik berhasil dimuat dari MySQL:",
            hasil.pesanan.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil transaksi pemilik:",
          error.message
        );
      }
    }

    muatPesananPemilik();

    return () => {
      aktif = false;
    };
  }, [userId, db.akun]);

  // Mengambil notifikasi dari MySQL
  useEffect(() => {
    if (!userId) return;

    let aktif = true;

    async function muatNotifikasi() {
      try {
        const hasil = await api("/notifikasi");

        if (aktif && Array.isArray(hasil)) {
          setDb((d) => ({
            ...d,
            notif: [
              ...d.notif.filter(
                (n) => Number(n.userId) !== Number(userId)
              ),
              ...hasil.map((n) => ({
                id: n.id,
                userId: Number(n.user_id),
                pesan: n.pesan,
                pesananId: n.pesanan_id,
                dibaca: Boolean(n.dibaca),
                tanggal: n.tanggal,
              })),
            ],
          }));

          console.log(
            "Notifikasi berhasil dimuat dari MySQL:",
            hasil.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil notifikasi:",
          error.message
        );
      }
    }

    muatNotifikasi();

    return () => {
      aktif = false;
    };
  }, [userId]);

  // Mengambil data produk langsung dari MySQL
  useEffect(() => {
    let aktif = true;

    async function muatProduk() {
      try {
        const hasil = await api("/produk");

        if (aktif && Array.isArray(hasil.produk)) {
          setDb((d) => ({
            ...d,
            produk: hasil.produk,
          }));

          console.log(
            "Produk berhasil dimuat dari MySQL:",
            hasil.produk.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil produk dari MySQL:",
          error.message
        );
      }
    }

    muatProduk();

    return () => {
      aktif = false;
    };
  }, []);

  // Mengambil kategori marketplace dari MySQL
  useEffect(() => {
    let aktif = true;

    async function muatKategori() {
      try {
        const hasil = await api("/kategori");

        if (aktif && Array.isArray(hasil.kategori)) {
          setDb((d) => ({
            ...d,
            kategori: hasil.kategori,
          }));

          console.log(
            "Kategori berhasil dimuat dari MySQL:",
            hasil.kategori.length
          );
        }
      } catch (error) {
        console.error("Gagal mengambil kategori:", error.message);
      }
    }

    muatKategori();

    return () => {
      aktif = false;
    };
  }, []);

  useEffect(() => {
    if (baruKeluar && lokasi.pathname === "/") {
      setBaruKeluar(false);
    }
  }, [baruKeluar, lokasi.pathname]);

  const pengguna =
    db.akun.find(
      (a) => Number(a.id) === Number(userId) && a.status === "aktif"
    ) || null;

  const ubah = (fn) => setDb((d) => ({ ...d, ...fn(d) }));

  const catat = (d, untuk, pesan, pesananId) => [
    ...d.notif,
    {
      id: uid(),
      userId: untuk,
      pesan,
      pesananId,
      dibaca: false,
      tanggal: sekarang(),
    },
  ];

  const ubahPesanan = (id, fn, pesanNotif, untuk) =>
    ubah((d) => {
      const x = d.pesanan.find((o) => o.id === id);

      return {
        pesanan: d.pesanan.map((o) =>
          o.id === id ? { ...o, ...fn(o) } : o
        ),
        notif: pesanNotif
          ? catat(d, untuk(x), pesanNotif, id)
          : d.notif,
      };
    });

  const keranjang = (db.keranjang[userId] || [])
    .map((i) => ({
      ...i,
      produk: db.produk.find(
        (p) => Number(p.id) === Number(i.produkId)
      ),
    }))
    .filter((i) => i.produk);

  const setKeranjang = (fn) =>
    ubah((d) => ({
      keranjang: {
        ...d.keranjang,
        [userId]: fn(d.keranjang[userId] || []),
      },
    }));

  // Mengambil data keranjang dari MySQL khusus akun pembeli
  useEffect(() => {
    if (!userId) return;

    const akunLogin = db.akun.find(
      (a) => Number(a.id) === Number(userId)
    );

    if (akunLogin?.peran !== "pembeli") return;

    let aktif = true;

    async function muatKeranjang() {
      try {
        const hasil = await api("/keranjang");

        if (aktif && Array.isArray(hasil.keranjang)) {
          setDb((d) => ({
            ...d,
            keranjang: {
              ...d.keranjang,
              [userId]: hasil.keranjang,
            },
          }));

          console.log(
            "Keranjang berhasil dimuat dari MySQL:",
            hasil.keranjang.length
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil keranjang dari MySQL:",
          error.message
        );
      }
    }

    muatKeranjang();

    return () => {
      aktif = false;
    };
  }, [userId, db.akun]);

  const aksi = {
    // Masuk menggunakan API dan akun MySQL
    async masuk(email, password) {
      try {
        const hasil = await api("/auth/masuk", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });

        if (!hasil.token || !hasil.akun) {
          throw new Error("Data login dari server tidak lengkap.");
        }

        localStorage.setItem(KEY_TOKEN, hasil.token);

        setBaruKeluar(false);
        setUserId(hasil.akun.id);

        setDb((d) => ({
          ...d,
          akun: [
            ...d.akun.filter(
              (a) => Number(a.id) !== Number(hasil.akun.id)
            ),
            hasil.akun,
          ],
        }));

        return { akun: hasil.akun };
      } catch (error) {
        return { pesan: error.message };
      }
    },

    // Keluar
    keluar: () => {
      localStorage.removeItem(KEY_TOKEN);
      setBaruKeluar(true);
      setUserId(null);
    },

    // Daftar pembeli atau penjual menggunakan API dan MySQL
    daftar: async (a) => {
      const hasil = await api("/auth/daftar", {
        method: "POST",
        body: JSON.stringify(a),
      });

      if (!hasil.akun) {
        throw new Error("Server tidak mengembalikan data akun.");
      }

      ubah((d) => ({
        akun: [...d.akun, hasil.akun],
      }));

      return hasil.akun;
    },

    async ubahAkun(id, patch) {
      try {
        const hasil = await api(`/akun/pengguna/${id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: patch.status }),
        });

        ubah((d) => ({
          akun: d.akun.map((a) =>
            Number(a.id) === Number(id)
              ? { ...a, status: hasil.status }
              : a
          ),
        }));

        return { pesan: hasil.pesan };
      } catch (error) {
        return { pesan: error.message };
      }
    },

    // Akun Saya: ubah profil melalui API dan MySQL
    async ubahProfil(patch) {
      try {
        const hasil = await api("/akun/profil", {
          method: "PUT",
          body: JSON.stringify(patch),
        });

        if (!hasil.akun) {
          throw new Error("Server tidak mengembalikan data profil.");
        }

        setDb((d) => ({
          ...d,
          akun: d.akun.map((a) =>
            Number(a.id) === Number(userId) ? hasil.akun : a
          ),
        }));

        return {};
      } catch (error) {
        return { pesan: error.message };
      }
    },

    // Akun Saya: ganti password melalui MySQL
    async ubahPassword(lama, baru) {
      try {
        await api("/akun/password", {
          method: "PUT",
          body: JSON.stringify({ lama, baru }),
        });

        return {};
      } catch (error) {
        return { pesan: error.message };
      }
    },

    async hapusAkun(id) {
      try {
        const hasil = await api(`/akun/pengguna/${id}`, {
          method: "DELETE",
        });

        ubah((d) => ({
          akun: hasil.aksi === "nonaktif"
            ? d.akun.map((a) =>
                Number(a.id) === Number(id)
                  ? { ...a, status: "nonaktif" }
                  : a
              )
            : d.akun.filter((a) => Number(a.id) !== Number(id)),
          produk: hasil.aksi === "hapus"
            ? d.produk.filter((p) => Number(p.penjualId) !== Number(id))
            : d.produk,
        }));

        return { pesan: hasil.pesan };
      } catch (error) {
        return { pesan: error.message };
      }
    },

    // Kategori toko
    async simpanKategoriToko(nama, lama) {
      const n = nama.trim();
      const saya = db.akun.find(
        (a) => Number(a.id) === Number(userId)
      );
      const daftar = saya?.kategoriToko || [];

      if (!n) {
        return { pesan: "Nama kategori toko wajib diisi." };
      }

      if (
        daftar.some(
          (k) => k.toLowerCase() === n.toLowerCase() && k !== lama
        )
      ) {
        return { pesan: "Kategori toko sudah ada." };
      }

      const kategoriBaru = lama
        ? daftar.map((k) => (k === lama ? n : k))
        : [...daftar, n];

      try {
        const hasilAkun = await api("/akun/profil", {
          method: "PUT",
          body: JSON.stringify({
            kategoriToko: kategoriBaru,
          }),
        });

        if (lama) {
          const hasilProduk = await api("/produk");

          const produkDiubah = hasilProduk.produk.filter(
            (p) =>
              Number(p.penjualId) === Number(userId) &&
              p.kategoriToko === lama
          );

          for (const p of produkDiubah) {
            await api(`/produk/${p.id}`, {
              method: "PUT",
              body: JSON.stringify({
                ...p,
                kategoriToko: n,
              }),
            });
          }
        }

        const hasilProduk = await api("/produk");

        ubah((d) => ({
          akun: d.akun.map((a) =>
            Number(a.id) === Number(userId) ? hasilAkun.akun : a
          ),
          produk: hasilProduk.produk,
        }));

        tampilToast("Kategori toko berhasil disimpan.");
        return {};
      } catch (error) {
        tampilToast(error.message, "gagal");
        return { pesan: error.message };
      }
    },

    async hapusKategoriToko(nama) {
      try {
        const saya = db.akun.find(
          (a) => Number(a.id) === Number(userId)
        );
        const kategoriBaru = (saya?.kategoriToko || []).filter(
          (k) => k !== nama
        );

        const hasilAkun = await api("/akun/profil", {
          method: "PUT",
          body: JSON.stringify({
            kategoriToko: kategoriBaru,
          }),
        });

        const hasilAwal = await api("/produk");

        const produkDiubah = hasilAwal.produk.filter(
          (p) =>
            Number(p.penjualId) === Number(userId) &&
            p.kategoriToko === nama
        );

        for (const p of produkDiubah) {
          await api(`/produk/${p.id}`, {
            method: "PUT",
            body: JSON.stringify({
              ...p,
              kategoriToko: "",
            }),
          });
        }

        const hasilProduk = await api("/produk");

        ubah((d) => ({
          akun: d.akun.map((a) =>
            Number(a.id) === Number(userId) ? hasilAkun.akun : a
          ),
          produk: hasilProduk.produk,
        }));

        tampilToast("Kategori toko berhasil dihapus.");
        return true;
      } catch (error) {
        tampilToast(error.message, "gagal");
        return false;
      }
    },

    async simpanKategori(k) {
      try {
        const nama = String(k.nama || "").trim();

        if (!nama) return "Nama kategori wajib diisi.";

        await api(
          k.id ? `/kategori/${k.id}` : "/kategori",
          {
            method: k.id ? "PUT" : "POST",
            body: JSON.stringify({ nama }),
          }
        );

        const hasilKategori = await api("/kategori");
        const hasilProduk = k.id ? await api("/produk") : null;

        setDb((d) => ({
          ...d,
          kategori: hasilKategori.kategori,
          ...(hasilProduk ? { produk: hasilProduk.produk } : {}),
        }));

        tampilToast(k.id
          ? "Kategori berhasil diperbarui."
          : "Kategori berhasil ditambahkan."
        );

        return "";
      } catch (error) {
        return error.message;
      }
    },

    async hapusKategori(id) {
      try {
        await api(`/kategori/${id}`, { method: "DELETE" });

        const hasil = await api("/kategori");

        setDb((d) => ({
          ...d,
          kategori: hasil.kategori,
        }));

        tampilToast("Kategori berhasil dihapus.");
        return "";
      } catch (error) {
        return error.message;
      }
    },

    // Simpan produk melalui API dan MySQL
    async simpanProduk(p) {
      try {
        const dataProduk = {
          ...p,
          nama: p.nama.trim(),
          harga: Number(p.harga),
          stok: Number(p.stok),
        };

        if (p.id) {
          await api(`/produk/${p.id}`, {
            method: "PUT",
            body: JSON.stringify(dataProduk),
          });
        } else {
          await api("/produk", {
            method: "POST",
            body: JSON.stringify(dataProduk),
          });
        }

        const hasil = await api("/produk");

        ubah((d) => ({
          produk: hasil.produk,
        }));

        tampilToast(
          p.id
            ? "Produk berhasil diperbarui."
            : "Produk berhasil ditambahkan."
        );

        return true;
      } catch (error) {
        tampilToast(error.message, "gagal");
        return false;
      }
    },

    async hapusProduk(id) {
      try {
        await api(`/produk/${id}`, {
          method: "DELETE",
        });

        const hasil = await api("/produk");

        ubah((d) => ({
          produk: hasil.produk,
        }));

        tampilToast("Produk berhasil dihapus.");

        return true;
      } catch (error) {
        tampilToast(error.message, "gagal");
        return false;
      }
    },

    // Tambah keranjang
    tambahKeranjang: async (p, jumlah = 1) => {
      const sudah =
        (db.keranjang[userId] || []).find(
          (i) => Number(i.produkId) === Number(p.id)
        )?.jumlah ?? 0;

      if (Math.min(sudah + jumlah, p.stok) <= sudah) {
        tampilToast(
          "Jumlah di keranjang sudah mencapai stok.",
          "info"
        );
        return;
      }

      try {
        const hasil = await api("/keranjang", {
          method: "POST",
          body: JSON.stringify({
            produkId: p.id,
            jumlah: Number(jumlah),
          }),
        });

        setKeranjang((k) => {
          const ada = k.find(
            (i) => Number(i.produkId) === Number(p.id)
          );

          return ada
            ? k.map((i) =>
                Number(i.produkId) === Number(p.id)
                  ? { ...i, jumlah: hasil.jumlah }
                  : i
              )
            : [
                ...k,
                {
                  produkId: p.id,
                  jumlah: hasil.jumlah,
                },
              ];
        });

        tampilToast(
          "Produk telah ditambahkan ke keranjang belanja."
        );
      } catch (error) {
        tampilToast(error.message, "gagal");
      }
    },

    ubahJumlah: async (produkId, jumlah) => {
      try {
        await api(`/keranjang/${produkId}`, {
          method: "PUT",
          body: JSON.stringify({ jumlah: Number(jumlah) }),
        });

        setKeranjang((k) =>
          k.map((i) =>
            Number(i.produkId) === Number(produkId)
              ? { ...i, jumlah: Number(jumlah) }
              : i
          )
        );
      } catch (error) {
        tampilToast(error.message, "gagal");
      }
    },

    hapusKeranjang: async (produkId) => {
      try {
        await api(`/keranjang/${produkId}`, {
          method: "DELETE",
        });

        setKeranjang((k) =>
          k.filter(
            (i) => Number(i.produkId) !== Number(produkId)
          )
        );
      } catch (error) {
        tampilToast(error.message, "gagal");
      }
    },


    simpanAlamat: async (a) => {
      try {
        const { id, pembeliId, ...payload } = a;

        if (id) {
          const hasil = await api(`/akun/alamat/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          });

          setDb((d) => ({
            ...d,
            alamat: d.alamat.map((x) =>
              Number(x.id) === Number(id)
                ? { ...x, ...payload, id: Number(id) }
                : x
            ),
          }));

          tampilToast("Alamat berhasil diperbarui.");
        } else {
          const hasil = await api("/akun/alamat", {
            method: "POST",
            body: JSON.stringify(payload),
          });

          setDb((d) => ({
            ...d,
            alamat: [
              ...d.alamat,
              {
                ...hasil.alamat,
                id: Number(hasil.alamat.id),
                pembeliId: Number(hasil.alamat.pembeliId),
              },
            ],
          }));

          tampilToast("Alamat berhasil ditambahkan.");
        }

        return true;
      } catch (error) {
        tampilToast(error.message, "gagal");
        return false;
      }
    },

    hapusAlamat: async (id) => {
      try {
        await api(`/akun/alamat/${id}`, {
          method: "DELETE",
        });

        setDb((d) => ({
          ...d,
          alamat: d.alamat.filter(
            (a) => Number(a.id) !== Number(id)
          ),
        }));

        tampilToast("Alamat berhasil dihapus.");
        return true;
      } catch (error) {
        tampilToast(error.message, "gagal");
        return false;
      }
    },


    // Buat pesanan
    async buatPesanan(alamatId, langsung, metodePembayaran = "BCA") {
      if (!["BCA", "BNI", "BRI", "COD"].includes(metodePembayaran)) {
        return { pesan: "Metode pembayaran tidak valid." };
      }
      const k = langsung
        ? langsung.items || [
            {
              produkId: langsung.produkId,
              jumlah: langsung.jumlah,
            },
          ]
        : db.keranjang[userId] || [];

      const al = db.alamat.find(
        (a) => Number(a.id) === Number(alamatId)
      );

      if (!al) {
        return {
          pesan: "Pilih alamat pengiriman terlebih dahulu.",
        };
      }

      if (k.length === 0) {
        return { pesan: "Tidak ada produk untuk dipesan." };
      }

      const kurang = k.some((i) => {
        const p = db.produk.find(
          (x) => Number(x.id) === Number(i.produkId)
        );

        return !p || p.stok < i.jumlah;
      });

      if (kurang) {
        return {
          pesan:
            "Stok produk tidak mencukupi. Periksa kembali jumlah pesanan.",
        };
      }

      const grup = {};

      k.forEach((i) => {
        const p = db.produk.find(
          (x) => Number(x.id) === Number(i.produkId)
        );

        if (!p) return;

        (grup[p.penjualId] = grup[p.penjualId] || []).push({
          produkId: p.id,
          nama: p.nama,
          harga: p.harga,
          jumlah: i.jumlah,
        });
      });

      try {
        const hasil = await api("/pesanan", {
          method: "POST",
          body: JSON.stringify({
            alamatId,
            metodePembayaran,
            items: k,
            langsung: Boolean(langsung),
            hapusDariKeranjang: langsung
              ? Boolean(langsung.hapusDariKeranjang)
              : true,
          }),
        });

        const baru = Object.entries(grup).map(
          ([penjualId, items], index) => ({
            id: hasil.ids[index],
            pembeliId: userId,
            penjualId: Number(penjualId),
            items,
            total: items.reduce(
              (t, i) => t + i.harga * i.jumlah,
              0
            ),
            alamat: `${al.penerima}, ${al.telepon}, ${al.alamat}`,
            status:
              metodePembayaran === "COD"
                ? "menunggu_konfirmasi"
                : "menunggu_pembayaran",
            dibayar: false,
            metodePembayaran,
            tanggal: sekarang(),
          })
        );

        const dipesanIds = new Set(
          k.map((i) => Number(i.produkId))
        );

        ubah((d) => ({
          pesanan: [...d.pesanan, ...baru],

          produk: d.produk.map((p) => {
            const item = k.find(
              (i) => Number(i.produkId) === Number(p.id)
            );

            return item
              ? { ...p, stok: p.stok - item.jumlah }
              : p;
          }),

          keranjang:
            langsung && !langsung.hapusDariKeranjang
              ? d.keranjang
              : {
                  ...d.keranjang,
                  [userId]: (d.keranjang[userId] || []).filter(
                    (i) => !dipesanIds.has(Number(i.produkId))
                  ),
                },
        }));

        return { ids: hasil.ids };
      } catch (error) {
        tampilToast(error.message, "gagal");
        return { pesan: error.message };
      }
    },

    // Penjual menerima pesanan melalui API dan MySQL
    async terima(id) {
      try {
        const hasil = await api(`/pesanan/${id}/terima`, {
          method: "PUT",
        });

        setDb((d) => ({
          ...d,
          pesanan: d.pesanan.map((o) =>
            Number(o.id) === Number(id)
              ? {
                  ...o,
                  status: hasil.status || "diproses",
                }
              : o
          ),
        }));

        tampilToast(
          hasil.pesan || "Pesanan berhasil diterima."
        );

        return {};
      } catch (error) {
        tampilToast(error.message, "gagal");
        return { pesan: error.message };
      }
    },

    // Penjual mengirim pesanan melalui API dan MySQL
    async kirim(id, resi) {
      try {
        const hasil = await api(`/pesanan/${id}/kirim`, {
          method: "PUT",
          body: JSON.stringify({
            resi: resi.trim(),
          }),
        });

        setDb((d) => ({
          ...d,
          pesanan: d.pesanan.map((o) =>
            Number(o.id) === Number(id)
              ? {
                  ...o,
                  resi: hasil.resi,
                  status: hasil.status || "dalam_pengiriman",
                }
              : o
          ),
        }));

        tampilToast(
          hasil.pesan || "Pesanan berhasil dikirim."
        );

        return {};
      } catch (error) {
        tampilToast(error.message, "gagal");
        return { pesan: error.message };
      }
    },

    // Pembeli mengonfirmasi pesanan telah diterima
    async selesai(id) {
      try {
        const hasil = await api(`/pesanan/${id}/selesai`, {
          method: "PUT",
        });

        setDb((d) => ({
          ...d,
          pesanan: d.pesanan.map((o) =>
            Number(o.id) === Number(id)
              ? {
                  ...o,
                  status: hasil.status || "selesai",
                  dibayar:
                    o.metodePembayaran === "COD"
                      ? true
                      : o.dibayar,
                }
              : o
          ),
        }));

        tampilToast(
          hasil.pesan || "Pesanan berhasil diselesaikan."
        );

        return {};
      } catch (error) {
        tampilToast(error.message, "gagal");
        return { pesan: error.message };
      }
    },

    // Konfirmasi pembayaran melalui API dan MySQL
    async bayar(id) {
      try {
        const hasil = await api(`/pesanan/${id}/bayar`, {
          method: "PUT",
        });

        setDb((d) => ({
          ...d,
          pesanan: d.pesanan.map((o) =>
            Number(o.id) === Number(id)
              ? {
                  ...o,
                  status: hasil.status || "menunggu_konfirmasi",
                  dibayar: true,
                }
              : o
          ),
        }));

        tampilToast(
          hasil.pesan || "Pembayaran berhasil dikonfirmasi."
        );

        return {};
      } catch (error) {
        tampilToast(error.message, "gagal");
        return { pesan: error.message };
      }
    },

    // Pemilik: atur persentase komisi marketplace
    async ubahKomisi(persen) {
      const n = Number(persen);

      if (
        String(persen).trim() === "" ||
        !Number.isFinite(n) ||
        n < 0 ||
        n > 100
      ) {
        return {
          pesan: "Komisi harus berupa angka 0 sampai 100.",
        };
      }

      try {
        const hasil = await api("/pengaturan/komisi", {
          method: "PUT",
          body: JSON.stringify({ persen: n }),
        });

        ubah((d) => ({
          pengaturan: {
            ...d.pengaturan,
            komisi: Number(hasil.komisi),
          },
        }));

        return {};
      } catch (error) {
        return { pesan: error.message };
      }
    },

    // Menandai semua notifikasi sebagai sudah dibaca
    async bacaSemuaNotif() {
      try {
        await api("/notifikasi/baca-semua", {
          method: "PUT",
        });

        setDb((d) => ({
          ...d,
          notif: d.notif.map((n) =>
            Number(n.userId) === Number(userId)
              ? { ...n, dibaca: true }
              : n
          ),
        }));

        tampilToast("Semua notifikasi sudah dibaca.");
      } catch (error) {
        tampilToast(error.message, "gagal");
      }
    },
  };

  return (
    <Ctx.Provider
      value={{
        db,
        pengguna,
        keranjang,
        aksi,
        baruKeluar,
        sesiSiap,
        toast,
        tutupToast: () => setToast(null),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
