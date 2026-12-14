
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CalendarDays, LayoutDashboard } from "lucide-react";
import Logo from "./Logo";
import { initials, colorFor } from "../utils/helpers";

function Navbar() {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-teal-50 text-teal-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
      <div className="flex items-center gap-8">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
          <Logo />
          <span>Team-Sync</span>
        </Link>

        <nav className="flex items-center gap-2">
          <NavLink to="/" end className={navLinkClass}>
            <LayoutDashboard size={17} />
            Dashboard
          </NavLink>

          <NavLink to="/calendar" className={navLinkClass}>
            <CalendarDays size={17} />
            Calendar
          </NavLink>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ background: colorFor(user?._id) }}
          >
            {initials(user?.name)}
          </span>

          <span className="hidden text-sm font-semibold text-slate-700 sm:block">
            {user?.name}
          </span>
        </div>

        <button
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          onClick={logout}
        >
          Log out
        </button>
      </div>
    </header>
  );
}

export default Navbar;
