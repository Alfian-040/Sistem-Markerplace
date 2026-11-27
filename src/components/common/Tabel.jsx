export default function Tabel({ heads, rows, kosong = "Belum ada data." }) {
  return (
    <div className="mb-4.5 overflow-x-auto rounded-[10px] border border-gray-200 bg-white">
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr>
            {heads.map((h) => (
              <th
                key={h}
                className="border-b border-gray-200 bg-slate-100 px-3.5 py-2.5 text-left text-xs font-bold tracking-wider text-slate-600 uppercase"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length > 0 ? (
            rows.map((r, i) => (
              <tr key={i} className="last:[&>td]:border-b-0">
                {r.map((c, j) => (
                  <td
                    key={j}
                    className="border-b border-gray-200 px-3.5 py-2.5 text-left align-middle text-[0.92rem]"
                  >
                    {c}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={heads.length} className="px-3.5 py-7 text-center text-[0.92rem] text-gray-500">
                {kosong}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}