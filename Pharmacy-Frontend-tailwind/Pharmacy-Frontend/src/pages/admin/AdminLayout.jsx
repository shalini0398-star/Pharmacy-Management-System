import { useContext, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext";
import useTheme from "../../hooks/useTheme";

const links = [
  { to: "/admin", label: "Dashboard", icon: "bx-grid-alt", end: true },
  { to: "/admin/products", label: "Products", icon: "bx-capsule" },
  { to: "/admin/orders", label: "Orders", icon: "bx-receipt" },
  { to: "/admin/messages", label: "Messages", icon: "bx-envelope" },
];

const itemClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? "bg-primary/10 text-primary"
      : "text-muted hover:bg-background hover:text-text dark:hover:bg-white/5 dark:hover:text-dark-text"
  }`;

function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const { logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();

  const [open, setOpen] = useState(false); // sidebar on small screens

  const title =
    links.find((link) =>
      link.end ? pathname === link.to : pathname.startsWith(link.to)
    )?.label ?? "Admin";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background text-text dark:bg-dark-bg dark:text-dark-text">
      {/* dark backdrop behind the sidebar on small screens */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        ></div>
      )}

      {/* ================= SIDEBAR ================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-border bg-surface transition-transform duration-200 lg:translate-x-0 dark:border-white/10 dark:bg-dark-surface ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center gap-2 border-b border-border px-5 dark:border-white/10">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-white">
            <i className="bx bx-plus-medical"></i>
          </span>

          <span className="font-semibold">MediCare</span>
          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
            Admin
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <i className={`bx ${link.icon} text-xl`}></i>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-border p-3 dark:border-white/10">
          <Link to="/" className={itemClass({ isActive: false })}>
            <i className="bx bx-store text-xl"></i>
            View store
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className={`${itemClass({ isActive: false })} w-full`}
          >
            <i className="bx bx-log-out text-xl"></i>
            Logout
          </button>
        </div>
      </aside>

      {/* ================= MAIN ================= */}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-surface px-4 sm:px-6 dark:border-white/10 dark:bg-dark-surface">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex size-9 items-center justify-center rounded-lg text-2xl hover:bg-background lg:hidden dark:hover:bg-white/5"
          >
            <i className="bx bx-menu"></i>
          </button>

          <h1 className="text-lg font-semibold">{title}</h1>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-auto flex size-9 items-center justify-center rounded-lg border border-border text-lg hover:bg-background dark:border-white/10 dark:hover:bg-white/5"
          >
            <i className={`bx ${isDark ? "bx-sun" : "bx-moon"}`}></i>
          </button>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
