import { useState } from "react";
import { useStore } from "../../context/Store";
import Field from "./Field";

const kosong = { lama: "", baru: "", konfirmasi: "" };

// Kartu "Ubah Password" — dipakai di halaman Profil Saya (pembeli & penjual).
// Berupa <form> sendiri, terpisah dari form profil.
export default function FormUbahPassword() {
  const { aksi } = useStore();
  const [form, setForm] = useState(kosong);
  const [errors, setErrors] = useState({});
  const [pesan, setPesan] = useState("");

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setPesan("");
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.lama) e.lama = "Password saat ini wajib diisi.";
    if (form.baru.length < 8) e.baru = "Password baru minimal 8 karakter.";
    else if (form.baru === form.lama)
      e.baru = "Password baru tidak boleh sama dengan password lama.";
    if (form.konfirmasi !== form.baru) e.konfirmasi = "Konfirmasi password tidak sama.";
    if (Object.keys(e).length) return setErrors(e);

    const hasil = aksi.ubahPassword(form.lama, form.baru);
    if (hasil.pesan) return setErrors({ lama: hasil.pesan });
    setForm(kosong);
    setErrors({});
    setPesan("Password berhasil diubah.");
  };

  const props = { form, errors, onChange };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="mb-3.5 flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white px-[18px] py-4"
    >
      <h2 className="mb-1 text-[1.3rem] font-bold text-gray-800">Ubah Password</h2>
      <p className="mb-2.5 text-[0.9rem] text-gray-500">
        Gunakan password yang kuat dan jangan dibagikan ke siapa pun.
      </p>
      {pesan && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[0.92rem] text-green-800"
        >
          {pesan}
        </p>
      )}

      <div className="max-w-[420px] rounded-xl border border-gray-200 bg-white p-6">
        <Field label="Password saat ini" name="lama" type="password" {...props} />
        <Field
          label="Password baru"
          name="baru"
          type="password"
          hint="Minimal 8 karakter."
          {...props}
        />
        <Field
          label="Konfirmasi password baru"
          name="konfirmasi"
          type="password"
          {...props}
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-transparent bg-[#0f766e] px-4 py-[9px] font-semibold text-white hover:bg-[#115e59]"
        >
          Ubah Password
        </button>
      </div>
    </form>
  );
}