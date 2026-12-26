import { useContext, useState } from "react";
import { Link } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext";
import { CartContext } from "../../context/CartContext";

import useRazorpayCheckout from "../../hooks/useRazorpayCheckout.js";

import Alert from "../../components/ui/Alert.jsx";
import PaymentMethodSelector from "../../components/paymentMethodSelector/PaymentMethodSelector.jsx";
import DeliveryDetails from "../../components/deliveryDetails/DeliveryDetails.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import PageLoader from "../../components/ui/PageLoader.jsx";
import Spinner from "../../components/ui/Spinner.jsx";

function Checkout() {
  const { user, isAuthenticated, loading: authLoading } =
    useContext(AuthContext);

  const { cart, cartCount, loading: cartLoading } = useContext(CartContext);

  const { startCheckout, startCodOrder, paymentLoading, paymentError } =
    useRazorpayCheckout();

  // ONLINE (Razorpay) or COD (Cash on Delivery)
  const [paymentMethod, setPaymentMethod] = useState("ONLINE");

  if (authLoading || (isAuthenticated && cartLoading)) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon="bx-lock-alt"
          title="Login Required"
          text="Please login to continue to checkout."
        >
          <Link to="/login" className="btn btn-primary">
            <i className="bx bx-log-in"></i>
            Login
          </Link>
        </EmptyState>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon="bx-cart-alt"
          title="Your cart is empty"
          text="Add some medicines before checking out."
        >
          <Link to="/products" className="btn btn-primary">
            <i className="bx bx-store"></i>
            Browse Products
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="page-container max-w-2xl py-10">
      <h1 className="text-3xl font-bold">Checkout</h1>

      {user && (
        <p className="mt-1 text-muted">
          Welcome, <strong className="text-text dark:text-dark-text">{user.username}</strong>
        </p>
      )}

      {paymentError && <Alert className="mt-6">{paymentError}</Alert>}

      <div className="card mt-6 p-6">
        <ul className="divide-y divide-border dark:divide-white/10">
          {cart.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{item.product.name}</p>
                <p className="text-sm text-muted">
                  ₹{Number(item.product.price).toLocaleString("en-IN")} ×{" "}
                  {item.quantity}
                </p>
              </div>

              <strong>₹{Number(item.subTotal).toLocaleString("en-IN")}</strong>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4 dark:border-white/10">
          <span className="text-muted">
            Total ({cartCount} item{cartCount !== 1 ? "s" : ""})
          </span>
          <span className="text-2xl font-bold text-primary">
            ₹{Number(cart.totalAmount).toLocaleString("en-IN")}
          </span>
        </div>

        <div className="mt-6">
          <DeliveryDetails user={user} />

          <PaymentMethodSelector
            value={paymentMethod}
            onChange={setPaymentMethod}
            disabled={paymentLoading}
          />
        </div>

        <button
          className="btn btn-primary btn-lg w-full"
          onClick={paymentMethod === "COD" ? startCodOrder : startCheckout}
          disabled={
            paymentLoading || !user?.address?.trim() || !user?.mobileNumber?.trim()
          }
        >
          {paymentLoading ? (
            <>
              <Spinner className="size-4" />
              Processing...
            </>
          ) : paymentMethod === "COD" ? (
            <>
              <i className="bx bx-check-circle"></i>
              Place Order (Cash on Delivery)
            </>
          ) : (
            <>
              <i className="bx bx-credit-card"></i>
              Proceed to Payment
            </>
          )}
        </button>

        <Link to="/cart" className="btn btn-ghost mt-3 w-full">
          <i className="bx bx-arrow-back"></i>
          Back to Cart
        </Link>
      </div>
    </div>
  );
}

export default Checkout;
