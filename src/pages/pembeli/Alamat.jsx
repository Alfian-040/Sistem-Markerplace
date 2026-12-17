import { useEffect, useState } from "react";
import { useStore } from "../../context/Store";

const API = "https://www.emsifa.com/api-wilayah-indonesia/v2";
const kosong = {
  penerima: "",
  telepon: "",
  alamat: "",
  provinsi: "",
  kota: "",
  kecamatan: "",
  kodePos: "",
  jenis: "Rumah",
};

export default function Alamat() {
  const { db, pengguna, aksi } = useStore();
  const saya = db.alamat.filter(
    (a) => Number(a.pembeliId) === Number(pengguna.id)
  );

  const [form, setForm] = useState(kosong);
  const [err, setErr] = useState("");
  const [provinsi, setProvinsi] = useState([]);
  const [kota, setKota] = useState([]);
  const [kecamatan, setKecamatan] = useState([]);
  const [desa, setDesa] = useState([]);
  const [bukaForm, setBukaForm] = useState(false);
  const [memuat, setMemuat] = useState(false);

  useEffect(() => {
    fetch(`${API}/provinces.json`)
      .then((r) => {
        if (!r.ok) throw new Error("Gagal mengambil data provinsi.");
        return r.json();
      })
      .then((r) => setProvinsi(r.data))
      .catch(() => setErr("Data provinsi gagal dimuat. Periksa koneksi internet."));
  }, []);

  const ubah = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const pilihProvinsi = async (e) => {
    const id = e.target.value;
    setForm((f) => ({
      ...f,
      provinsi: provinsi.find((p) => p.id === id)?.name || "",
      kota: "",
      kecamatan: "",
      kodePos: "",
    }));
    setKota([]);
    setKecamatan([]);
    setDesa([]);
    if (!id) return;

    try {
      const r = await fetch(`${API}/regencies/${id}.json`);
      if (!r.ok) throw new Error();
      const data = await r.json();
      setKota(data.data);
    } catch {
      setErr("Data kota/kabupaten gagal dimuat.");
    }
  };

  const pilihKota = async (e) => {
    const id = e.target.value;
    setForm((f) => ({
      ...f,
      kota: kota.find((k) => k.id === id)?.name || "",
      kecamatan: "",
      kodePos: "",
    }));
    setKecamatan([]);
    setDesa([]);
    if (!id) return;

    try {
      const r = await fetch(`${API}/districts/${id}.json`);
      if (!r.ok) throw new Error();
      const data = await r.json();
      setKecamatan(data.data);
    } catch {
      setErr("Data kecamatan gagal dimuat.");
    }
  };

  const pilihKecamatan = async (e) => {
    const id = e.target.value;
    setForm((f) => ({
      ...f,
      kecamatan: kecamatan.find((k) => k.id === id)?.name || "",
      kodePos: "",
    }));
    setDesa([]);
    if (!id) return;

    try {
      const r = await fetch(`${API}/villages/${id}.json`);
      if (!r.ok) throw new Error();
      const data = await r.json();
      setDesa(data.data);
    } catch {
      setErr("Data kelurahan/desa gagal dimuat.");
    }
  };

  const pilihDesa = (e) => {
    const d = desa.find((x) => x.id === e.target.value);
    setForm((f) => ({ ...f, kodePos: d?.postal_code || "" }));
  };


  const simpan = async (e) => {
    e.preventDefault();

    if (
      !form.penerima.trim() ||
      !form.telepon.trim() ||
      !form.alamat.trim() ||
      !form.provinsi ||
      !form.kota ||
      !form.kecamatan ||
      !form.kodePos
    ) {
      setErr("Semua kolom wajib diisi, termasuk kode pos.");
      return;
    }

    setMemuat(true);

    try {
      const berhasil = await aksi.simpanAlamat({
        ...form,
        penerima: form.penerima.trim(),
        telepon: form.telepon.trim(),
        alamat: `${form.alamat.trim()}, Kecamatan ${form.kecamatan}, ${form.kota}, ${form.provinsi}, ${form.kodePos}`,
      });

      if (berhasil) {
        setForm(kosong);
        setErr("");
        setBukaForm(false);
      }
    } catch (error) {
      setErr(error.message || "Gagal menyimpan alamat.");
    } finally {
      setMemuat(false);
    }
  };



  const edit = async (a) => {
    setForm({
      ...kosong,
      ...a,
      alamat: a.alamat.split(", Kecamatan ")[0],
    });

    setErr("");
    setBukaForm(true);
    setMemuat(true);

    try {
      const dataProvinsi = await fetch(`${API}/provinces.json`).then((r) => r.json());
      const daftarProvinsi = dataProvinsi.data || [];
      setProvinsi(daftarProvinsi);

      const p = daftarProvinsi.find((x) => x.name === a.provinsi);
      if (!p) return;

      const dataKota = await fetch(`${API}/regencies/${p.id}.json`).then((r) => r.json());
      const daftarKota = dataKota.data || [];
      setKota(daftarKota);

      const k = daftarKota.find((x) => x.name === a.kota);
      if (!k) return;

      const dataKecamatan = await fetch(`${API}/districts/${k.id}.json`).then((r) => r.json());
      const daftarKecamatan = dataKecamatan.data || [];
      setKecamatan(daftarKecamatan);

      const kec = daftarKecamatan.find((x) => x.name === a.kecamatan);
      if (!kec) return;

      const dataDesa = await fetch(`${API}/villages/${kec.id}.json`).then((r) => r.json());
      setDesa(dataDesa.data || []);
    } catch (error) {
      setErr("Gagal memuat data wilayah alamat.");
    } finally {
      setMemuat(false);
    }
  };


  const hapus = async (id) => {
  if (window.confirm("Hapus alamat ini?")) {
    await aksi.hapusAlamat(id);
  }
};

  const kelasInput =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-gray-800 outline-none focus:border-[#0f766e] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500";

  return (
    <section>
      <h1 className="mb-3 text-[1.6rem] font-bold text-gray-800">Alamat Pengiriman</h1>

      {saya.map((a) => (
        <div
          key={a.id}
          className="mb-3.5 flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
        >
          <div>
            <strong className="text-gray-800">{a.penerima}</strong> · {a.telepon}
          </div>
          <p className="mt-1 text-gray-800">{a.alamat}</p>
          <span className="mt-1 text-xs text-gray-500">{a.jenis || "Alamat"}</span>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => edit(a)}
              className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={() => hapus(a.id)}
              className="cursor-pointer rounded-lg border border-transparent bg-gray-100 px-3 py-[5px] text-[0.85rem] font-semibold text-gray-800 hover:bg-gray-200"
            >
              Hapus
            </button>
          </div>
        </div>
      ))}

      {!bukaForm ? (
        <button
          type="button"
          onClick={() => {
            setForm(kosong);
            setErr("");
            setBukaForm(true);
          }}
          className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
        >
          + Tambah Alamat Baru
        </button>
      ) : (
        <form
          onSubmit={simpan}
          className="mb-3.5 flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
        >
          <h2 className="mb-3 text-lg font-bold text-gray-800">Alamat Baru</h2>

          {err && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[0.92rem] text-red-700"
            >
              {err}
            </p>
          )}

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="penerima" className="text-[0.92rem] font-semibold text-gray-800">
              Nama penerima
            </label>
            <input
              id="penerima"
              name="penerima"
              value={form.penerima}
              onChange={ubah}
              className={kelasInput}
            />
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="telepon" className="text-[0.92rem] font-semibold text-gray-800">
              Nomor telepon
            </label>
            <input
              id="telepon"
              name="telepon"
              value={form.telepon}
              onChange={ubah}
              className={kelasInput}
            />
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="provinsi" className="text-[0.92rem] font-semibold text-gray-800">
              Provinsi
            </label>
            <select
              id="provinsi"
              value={provinsi.find((p) => p.name === form.provinsi)?.id || ""}
              onChange={pilihProvinsi}
              className={kelasInput}
            >
              <option value="">Pilih provinsi</option>
              {provinsi.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="kota" className="text-[0.92rem] font-semibold text-gray-800">
              Kota/Kabupaten
            </label>
            <select
              id="kota"
              value={kota.find((k) => k.name === form.kota)?.id || ""}
              onChange={pilihKota}
              disabled={!kota.length}
              className={kelasInput}
            >
              <option value="">Pilih kota/kabupaten</option>
              {kota.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="kecamatan" className="text-[0.92rem] font-semibold text-gray-800">
              Kecamatan
            </label>
            <select
              id="kecamatan"
              value={kecamatan.find((k) => k.name === form.kecamatan)?.id || ""}
              onChange={pilihKecamatan}
              disabled={!kecamatan.length}
              className={kelasInput}
            >
              <option value="">Pilih kecamatan</option>
              {kecamatan.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="desa" className="text-[0.92rem] font-semibold text-gray-800">
              Kelurahan/Desa
            </label>
            <select
              id="desa"
              value={desa.find((d) => d.postal_code === form.kodePos)?.id || ""}
              onChange={pilihDesa}
              disabled={!desa.length}
              className={kelasInput}
            >
              <option value="">Pilih kelurahan/desa</option>
              {desa.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="kodePos" className="text-[0.92rem] font-semibold text-gray-800">
              Kode Pos
            </label>
            <input
              id="kodePos"
              name="kodePos"
              value={form.kodePos}
              onChange={ubah}
              className={kelasInput}
            />
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label htmlFor="alamat" className="text-[0.92rem] font-semibold text-gray-800">
              Detail alamat (nama jalan, nomor rumah, patokan)
            </label>
            <textarea
              id="alamat"
              name="alamat"
              value={form.alamat}
              onChange={ubah}
              className={`${kelasInput} min-h-[84px] resize-y`}
            />
          </div>

          <div className="mb-3.5 flex flex-col gap-1.5">
            <label className="text-[0.92rem] font-semibold text-gray-800">
              Tandai Sebagai:
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {["Rumah", "Kantor"].map((jenis) => (
                <button
                  key={jenis}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, jenis }))}
                  className={`cursor-pointer rounded-lg border border-transparent px-4 py-[9px] font-semibold ${
                    form.jenis === jenis
                      ? "bg-[#0f766e] text-white"
                      : "bg-transparent text-gray-800 hover:bg-slate-100"
                  }`}
                >
                  {jenis}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBukaForm(false);
                setForm(kosong);
                setErr("");
              }}
              className="cursor-pointer rounded-lg border border-transparent bg-transparent px-4 py-[9px] font-semibold text-gray-800 hover:bg-slate-100"
            >
              Nanti Saja
            </button>
            <button
              type="submit"
              disabled={memuat}
              className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              OK
            </button>
          </div>
        </form>
      )}
    </section>
  );
}