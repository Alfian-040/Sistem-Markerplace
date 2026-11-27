import { NavLink, Outlet } from "react-router-dom";

export default function LayoutDashboard({ judul, menu }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row md:gap-8">
      <aside className="flex w-full shrink-0 flex-row flex-wrap gap-1 border-b border-gray-200 bg-white p-3 md:w-[300px] md:flex-col md:rounded-tr-xl md:border md:border-b-0 md:border-l-0 md:px-[18px] md:py-5">
        <p className="mb-2 w-full border-b border-gray-200 px-3.5 pt-2.5 pb-4 text-[1.1rem] font-bold text-[#0f766e]">
          {judul}
        </p>
        {menu.map((m) => (
          <NavLink
            key={m.to}
            to={m.to}
            end={m.end}
            className={({ isActive }) =>
              `rounded-lg px-4 py-3 text-base no-underline transition-colors ${
                isActive
                  ? "bg-gray-800 font-semibold text-white"
                  : "text-gray-800 hover:bg-slate-100"
              }`
            }
          >
            {m.label}
          </NavLink>
        ))}
      </aside>
      <section className="min-w-0 max-w-[1120px] flex-1 px-4 py-5 pb-10 md:py-7 md:pr-8 md:pb-14 md:pl-0">
        <Outlet />
      </section>
    </div>
  );
}