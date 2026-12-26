import { Fragment, useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext";
import { CartContext } from "../../context/CartContext";
import { getCategories } from "../../service/categoryService";

import SearchBar from "../searchBar/SearchBar";

const MAX_CATEGORY_LINKS = 5;

// One link of the menu row. It is "active" when the address matches.
// (Category links differ only by ?category=..., so the query is compared too.)
function MenuLink({ to, label, icon, onClick, block = false }) {
  const { pathname, search } = useLocation();

  const active = to.includes("?")
    ? pathname + search === to
    : pathname === to && !search;

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`whitespace-nowrap text-sm font-medium transition ${
        block
          ? "flex items-center gap-2 rounded-md px-2.5 py-2"
          : "border-b-2 px-1 py-3"
      } ${
        active
          ? block
            ? "text-primary"
            : "border-primary text-primary"
          : block
            ? "text-text hover:text-primary dark:text-dark-text"
            : "border-transparent text-text hover:text-primary dark:text-dark-text"
      }`}
    >
      {icon && <i className={`bx ${icon}`}></i>}
      {label}
    </Link>
  );
}

function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // while the saved login is being checked, nothing is shown instead of the
  // Login / Register buttons (otherwise they flash and then change)
  const { isAuthenticated, loading: authLoading, logout } =
    useContext(AuthContext);
  const { cartCount } = useContext(CartContext);

  const [categories, setCategories] = useState([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  // the home page has its own big search box, so the navbar one is hidden there
  const showSearch = pathname !== "/";

  useEffect(() => {
    let cancelled = false;

    getCategories()
      .then((response) => {
        if (!cancelled) {
          setCategories(response.data ?? []);
        }
      })
      .catch(() => {
        // the menu simply shows fewer links
      })
      .finally(() => {
        if (!cancelled) {
          setCategoriesLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const toggleTheme = () => {
    const next = !isDark;

    document.documentElement.classList.toggle("dark", next);

    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage unavailable - theme still changes for this session
    }

    setIsDark(next);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const categoryLink = (category) =>
    `/categories?category=${encodeURIComponent(category.name)}`;

  // second row on large screens
  const rowLinks = [
    { to: "/products", label: "All Medicines" },
    ...categories.slice(0, MAX_CATEGORY_LINKS).map((category) => ({
      to: categoryLink(category),
      label: category.name,
    })),
    ...(categories.length > MAX_CATEGORY_LINKS
      ? [{ to: "/categories", label: "More Categories" }]
      : []),
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact Us" },
  ];

  // slide-down menu on small screens
  const menuLinks = [
    { to: "/", label: "Home", icon: "bx-home-alt" },
    { to: "/products", label: "All Medicines", icon: "bx-capsule" },
    ...categories.map((category) => ({
      to: categoryLink(category),
      label: category.name,
      icon: "bx-category",
    })),
    { to: "/about", label: "About Us", icon: "bx-info-circle" },
    { to: "/contact", label: "Contact Us", icon: "bx-envelope" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-surface dark:bg-dark-surface">
      {/* ================= TOP ROW ================= */}
      <div className="border-b border-border dark:border-white/10">
        <div className="page-container flex h-16 items-center gap-4">
          {/* BRAND */}
          <Link to="/" onClick={closeMenu} className="flex shrink-0 items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-md bg-primary text-lg text-white">
              <i className="bx bx-plus-medical"></i>
            </span>

            <span className="text-xl leading-none font-bold">MediCare</span>
          </Link>

          {/* SEARCH (large screens) */}
          <div className="mx-auto hidden w-full max-w-lg flex-1 lg:block">
            {showSearch && <SearchBar />}
          </div>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            {/* THEME TOGGLE */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
              className="btn btn-ghost size-10 p-0"
            >
              <i className={`bx ${isDark ? "bx-sun" : "bx-moon"} text-lg`}></i>
            </button>

            {/* DESKTOP ACTIONS */}
            <div className="hidden items-center gap-2 lg:flex">
              {authLoading ? (
                <div
                  aria-hidden="true"
                  className="h-10 w-48 animate-pulse rounded-lg bg-border dark:bg-white/10"
                ></div>
              ) : !isAuthenticated ? (
                <>
                  <Link to="/login" className="btn btn-outline">
                    <i className="bx bx-log-in"></i>
                    Login
                  </Link>

                  <Link to="/register" className="btn btn-primary">
                    <i className="bx bx-user-plus"></i>
                    Register
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/cart" className="btn btn-outline relative">
                    <i className="bx bx-cart text-lg"></i>
                    Cart
                    <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-white">
                      {cartCount}
                    </span>
                  </Link>

                  <Link to="/orders" className="btn btn-ghost">
                    <i className="bx bx-receipt"></i>
                    Orders
                  </Link>

                  <Link
                    to="/profile"
                    aria-label="My profile"
                    title="My profile"
                    className="btn btn-ghost size-10 p-0"
                  >
                    <i className="bx bx-user text-lg"></i>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="btn btn-ghost hover:border-accent hover:bg-accent hover:text-white"
                  >
                    <i className="bx bx-log-out"></i>
                    Logout
                  </button>
                </>
              )}
            </div>

            {/* MOBILE: cart shortcut */}
            {isAuthenticated && (
              <Link
                to="/cart"
                onClick={closeMenu}
                aria-label="Cart"
                className="btn btn-ghost relative size-10 p-0 lg:hidden"
              >
                <i className="bx bx-cart text-lg"></i>
                <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-white">
                  {cartCount}
                </span>
              </Link>
            )}

            {/* MOBILE: menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              className="btn btn-ghost size-10 p-0 lg:hidden"
            >
              <i className={`bx ${menuOpen ? "bx-x" : "bx-menu"} text-2xl`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* ================= MENU ROW (large screens) ================= */}
      <nav
        aria-label="Main"
        className="hidden border-b border-border lg:block dark:border-white/10"
      >
        <div className="page-container flex items-center justify-center gap-x-10 overflow-x-auto">
          {rowLinks.map((link, index) => (
            <Fragment key={link.to}>
              {/* the category links come from the server: keep their room reserved */}
              {index === 1 && !categoriesLoaded && (
                <span aria-hidden="true" className="flex items-center gap-x-10">
                  {[0, 1, 2].map((item) => (
                    <span
                      key={item}
                      className="my-3 h-5 w-20 animate-pulse rounded bg-border dark:bg-white/10"
                    ></span>
                  ))}
                </span>
              )}

              <MenuLink to={link.to} label={link.label} />
            </Fragment>
          ))}
        </div>
      </nav>

      {/* ================= MOBILE MENU ================= */}
      {menuOpen && (
        <div className="border-b border-border bg-surface lg:hidden dark:border-white/10 dark:bg-dark-surface">
          <div className="page-container max-h-[75vh] space-y-3 overflow-y-auto py-4">
            {showSearch && <SearchBar onSearched={closeMenu} />}

            <nav className="flex flex-col gap-0.5" aria-label="Mobile">
              {menuLinks.map((link) => (
                <MenuLink
                  key={link.to}
                  to={link.to}
                  label={link.label}
                  icon={link.icon}
                  onClick={closeMenu}
                  block
                />
              ))}

              {isAuthenticated && (
                <>
                  <MenuLink to="/cart" label={`Cart (${cartCount})`} icon="bx-cart" onClick={closeMenu} block />
                  <MenuLink to="/orders" label="My Orders" icon="bx-receipt" onClick={closeMenu} block />
                  <MenuLink to="/profile" label="My Profile" icon="bx-user" onClick={closeMenu} block />
                </>
              )}
            </nav>

            {authLoading ? null : !isAuthenticated ? (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={closeMenu} className="btn btn-outline">
                  <i className="bx bx-log-in"></i>
                  Login
                </Link>

                <Link to="/register" onClick={closeMenu} className="btn btn-primary">
                  <i className="bx bx-user-plus"></i>
                  Register
                </Link>
              </div>
            ) : (
              <button
                onClick={handleLogout}
                className="btn btn-ghost w-full hover:border-accent hover:bg-accent hover:text-white"
              >
                <i className="bx bx-log-out"></i>
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
