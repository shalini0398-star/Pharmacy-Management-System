import { Link } from "react-router-dom";

// Shown when a page crashes unexpectedly (instead of a blank white screen)
function RouteError() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-accent/15 text-5xl text-accent">
        <i className="bx bx-error"></i>
      </span>

      <h1 className="mt-5 text-2xl font-semibold">Something went wrong</h1>

      <p className="mt-2 text-muted">
        The page could not be shown. Please reload it or go back home.
      </p>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn btn-primary"
        >
          Reload page
        </button>

        <Link to="/" className="btn btn-ghost">
          Go home
        </Link>
      </div>
    </div>
  );
}

export default RouteError;
