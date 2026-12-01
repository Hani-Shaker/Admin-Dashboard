import { Bell, LogOut, Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const iconBtn =
  "grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700";

export default function HeaderActions({ user, onLogout }) {
  const { theme, toggleTheme } = useTheme();
  const name = user?.username || user?.name || "admin";
  const role = user?.role || "Admin";

  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label="Notifications" className={`relative ${iconBtn}`}>
        <Bell size={20} />
        <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-red-500" />
      </button>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={iconBtn}
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 font-semibold text-white">
          {name.charAt(0).toUpperCase()}
        </div>
        <div className="hidden leading-tight sm:block">
          <p className="font-semibold text-slate-900 dark:text-white">{name}</p>
          <p className="text-sm capitalize text-slate-500 dark:text-slate-400">{role}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="flex h-11 items-center gap-2 rounded-xl bg-red-500 px-4 font-semibold text-white transition hover:bg-red-600"
      >
        <LogOut size={18} />
        <span className="hidden sm:inline">Logout</span>
      </button>
    </div>
  );
}