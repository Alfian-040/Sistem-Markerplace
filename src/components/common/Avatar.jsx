// Foto profil bulat. Jika foto kosong, tampil ikon orang sebagai pengganti.
export default function Avatar({ foto, size = 64, nama = "" }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-gray-200 text-gray-400"
    >
      {foto ? (
        <img
          src={foto}
          alt={nama ? `Foto profil ${nama}` : "Foto profil"}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 24 24"
          width={size * 0.6}
          height={size * 0.6}
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z" />
        </svg>
      )}
    </div>
  );
}