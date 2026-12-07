import {
  LayoutDashboard,
  Users,
  PlusCircle,
  CreditCard,
  Bell,
  BookOpen,
  Store,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Add Udhaar", path: "/add-udhaar", icon: PlusCircle },
  { name: "Payments", path: "/payments", icon: CreditCard },
  { name: "Reminders", path: "/reminders", icon: Bell },
];

function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 flex-col bg-slate-950 text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-6 py-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
          <BookOpen size={23} />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">UdhaarBook</h1>
          <p className="text-xs text-slate-400">Smart credit ledger</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-7">
        <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
          Workspace
        </p>

        <div className="space-y-2">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-emerald-400" />
                  )}
                  <Icon
                    size={19}
                    className={isActive ? "text-emerald-400" : "text-slate-500 group-hover:text-white"}
                  />
                  {name}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <Store size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Demo Shop</p>
            <p className="mt-1 text-xs text-slate-400">Your business ledger</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
