import { Link } from "react-router-dom";

// "Deliver to" box shown before placing an order.
// Orders are delivered to the address saved in the customer's profile.
function DeliveryDetails({ user }) {
  const missing = !user?.address?.trim() || !user?.mobileNumber?.trim();

  return (
    <div className="mb-5 rounded-lg border border-border p-3 text-sm dark:border-white/10">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">Deliver to</h3>

        <Link to="/profile" className="text-xs font-medium text-primary hover:underline">
          {missing ? "Add details" : "Change"}
        </Link>
      </div>

      {missing ? (
        <p className="mt-2 flex items-start gap-1.5 text-accent">
          <i className="bx bx-info-circle mt-0.5 text-base"></i>
          Add your delivery address and mobile number in your profile to place an order.
        </p>
      ) : (
        <div className="mt-2 space-y-0.5 text-muted">
          <p className="font-medium text-text dark:text-dark-text">
            {user.fullName || user.username}
          </p>
          <p>{user.mobileNumber}</p>
          <p className="break-words">{user.address}</p>
        </div>
      )}
    </div>
  );
}

export default DeliveryDetails;
