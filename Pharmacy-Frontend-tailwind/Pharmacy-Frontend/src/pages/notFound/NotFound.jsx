import { Link } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";

function NotFound() {
  return (
    <div className="page-container py-16">
      <EmptyState
        icon="bx-error-circle"
        title="Page not found"
        text="The page you are looking for doesn't exist or has been moved."
      >
        <Link to="/" className="btn btn-primary">
          <i className="bx bx-home-alt"></i>
          Go Home
        </Link>

        <Link to="/products" className="btn btn-outline">
          <i className="bx bx-capsule"></i>
          Medicines
        </Link>
      </EmptyState>
    </div>
  );
}

export default NotFound;
