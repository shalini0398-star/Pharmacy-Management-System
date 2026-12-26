import { Link } from "react-router-dom";

// Page frame for Login and Register: no navbar, no footer - only the form.
// The small logo above the card is the way back to the store.
function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10 dark:bg-dark-bg">
      <Link
        to="/"
        aria-label="MediCare home"
        className="mb-6 flex items-center gap-2 text-xl font-semibold"
      >
        <span className="flex size-9 items-center justify-center rounded-md bg-primary text-white">
          <i className="bx bx-plus-medical"></i>
        </span>
        MediCare
      </Link>

      {children}
    </div>
  );
}

export default AuthLayout;
