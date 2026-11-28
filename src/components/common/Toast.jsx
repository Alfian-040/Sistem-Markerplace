import { useStore } from "../../context/Store";

// Notifikasi singkat di tengah layar. Pesan diatur lewat Store (toast).
export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  const sukses = toast.jenis !== "info";

  return (
    <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center px-4">
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        className="flex w-[min(320px,100%)] flex-col items-center gap-3 rounded-2xl bg-gray-800/90 px-6 py-7 text-center text-white shadow-[0_12px_32px_rgba(0,0,0,0.3)]"
      >
        <span
          className={`grid h-14 w-14 place-items-center rounded-full ${
            sukses ? "bg-[#0f766e]" : "bg-amber-500"
          }`}
        >
          {sukses ? (
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 7v6" />
              <path d="M12 17h.01" />
            </svg>
          )}
        </span>
        <p className="text-[0.95rem] font-semibold">{toast.pesan}</p>
      </div>
    </div>
  );
}