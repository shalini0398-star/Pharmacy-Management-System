import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { CONTACT } from "../../constants/contact";

const linkClass = "text-muted transition hover:text-primary";

function Footer() {
  const { isAuthenticated, loading } = useContext(AuthContext);

  return (
    <footer className="mt-auto border-t border-border bg-surface dark:border-white/10 dark:bg-dark-surface">
      <div className="page-container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 text-lg font-bold">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-white">
              <i className="bx bx-plus-medical"></i>
            </span>
            MediCare
          </Link>

          <p className="mt-3 max-w-xs text-sm text-muted">
            An online pharmacy to search medicines, order them and track your
            orders in one place.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">Shop</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className={linkClass}>All medicines</Link></li>
            <li><Link to="/categories" className={linkClass}>Categories</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">Account</h3>
          <ul className="space-y-2 text-sm">
            {loading ? null : isAuthenticated ? (
              <>
                <li><Link to="/cart" className={linkClass}>My cart</Link></li>
                <li><Link to="/orders" className={linkClass}>My orders</Link></li>
                <li><Link to="/profile" className={linkClass}>My profile</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/login" className={linkClass}>Login</Link></li>
                <li><Link to="/register" className={linkClass}>Register</Link></li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">Company</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className={linkClass}>About us</Link></li>
            <li><Link to="/contact" className={linkClass}>Contact us</Link></li>
            {CONTACT.email && (
              <li>
                <a href={`mailto:${CONTACT.email}`} className={linkClass}>
                  {CONTACT.email}
                </a>
              </li>
            )}
            {CONTACT.phone && <li className="text-muted">{CONTACT.phone}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-muted dark:border-white/10">
        &copy; {new Date().getFullYear()} MediCare. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
