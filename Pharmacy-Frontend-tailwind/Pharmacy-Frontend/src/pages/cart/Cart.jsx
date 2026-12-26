import { useContext, useState } from "react";

import { Link } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext.jsx";

import { CartContext } from "../../context/CartContext.jsx";

import useRazorpayCheckout from "../../hooks/useRazorpayCheckout.js";
import { MAX_CART_QUANTITY } from "../../constants/cart.js";

import Alert from "../../components/ui/Alert.jsx";
import { getProductImage } from "../../utils/image.js";
import PaymentMethodSelector from "../../components/paymentMethodSelector/PaymentMethodSelector.jsx";
import DeliveryDetails from "../../components/deliveryDetails/DeliveryDetails.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import PageLoader from "../../components/ui/PageLoader.jsx";
import Spinner from "../../components/ui/Spinner.jsx";

const qtyBtn =
  "flex size-9 items-center justify-center text-lg transition hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-inherit";

function Cart() {
  const { user, isAuthenticated, loading: authLoading } =
    useContext(AuthContext);

  // orders are delivered to the address saved in the profile
  const missingDelivery = !user?.address?.trim() || !user?.mobileNumber?.trim();

  const {
    cart,
    cartCount,
    loading,
    error,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useContext(CartContext);

  const { startCheckout, startCodOrder, paymentLoading, paymentError } =
    useRazorpayCheckout();

  // ONLINE (Razorpay) or COD (Cash on Delivery)
  const [paymentMethod, setPaymentMethod] = useState("ONLINE");

  const [actionError, setActionError] = useState("");

  const [processingProductId, setProcessingProductId] = useState(null);

  const [clearingCart, setClearingCart] = useState(false);

  // =================================
  // UPDATE PRODUCT QUANTITY
  // =================================

  const handleQuantityChange = async (productId, quantity) => {
    setActionError("");

    setProcessingProductId(productId);

    try {
      await updateQuantity(productId, quantity);
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Unable to update quantity"
      );
    } finally {
      setProcessingProductId(null);
    }
  };

  // =================================
  // REMOVE PRODUCT
  // =================================

  const handleRemove = async (productId) => {
    setActionError("");

    setProcessingProductId(productId);

    try {
      await removeFromCart(productId);
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Unable to remove product"
      );
    } finally {
      setProcessingProductId(null);
    }
  };

  // =================================
  // CLEAR CART
  // =================================

  const handleClearCart = async () => {
    setActionError("");

    setClearingCart(true);

    try {
      await clearCart();
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to clear cart");
    } finally {
      setClearingCart(false);
    }
  };

  // =================================
  // AUTH LOADING (page refresh)
  // =================================

  if (authLoading) {
    return <PageLoader />;
  }

  // =================================
  // USER NOT LOGGED IN
  // =================================

  if (!isAuthenticated) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon="bx-cart"
          title="Login Required"
          text="Please login to view your shopping cart."
        >
          <Link to="/login" className="btn btn-primary">
            <i className="bx bx-log-in"></i>
            Login
          </Link>
        </EmptyState>
      </div>
    );
  }

  // =================================
  // CART LOADING
  // =================================

  if (loading) {
    return <PageLoader text="Loading your cart..." />;
  }

  // =================================
  // CART PAGE
  // =================================

  return (
    <div className="page-container py-10">
      {/* PAGE HEADING */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <i className="bx bx-cart text-primary"></i>
            Medicine Cart
          </h1>

          <p className="mt-1 text-muted">
            {cartCount} item{cartCount !== 1 ? "s" : ""} in your cart
          </p>
        </div>

        <Link to="/products" className="btn btn-outline">
          <i className="bx bx-shopping-bag"></i>
          Continue Shopping
        </Link>
      </div>

      <div className="mb-6 space-y-3 empty:hidden">
        {error && <Alert>{error}</Alert>}
        {actionError && <Alert>{actionError}</Alert>}
        {paymentError && <Alert>{paymentError}</Alert>}
      </div>

      {/* EMPTY CART */}
      {cart.items.length === 0 ? (
        <EmptyState
          icon="bx-cart-alt"
          title="Your cart is empty"
          text="Add some medicines and they will appear here."
        >
          <Link to="/products" className="btn btn-primary">
            <i className="bx bx-store"></i>
            Browse Products
          </Link>
        </EmptyState>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-3">
          {/* CART ITEMS */}
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => {
              const product = item.product;

              const firstImage = getProductImage(product);

              const isProcessing = processingProductId === product.id;

              const maximumQuantityReached =
                item.quantity >= Math.min(product.stock, MAX_CART_QUANTITY);

              return (
                <div
                  key={item.id}
                  className="card grid gap-4 p-4 sm:grid-cols-[8rem_1fr_auto] sm:items-center"
                >
                  {/* IMAGE */}
                  <Link
                    to={`/products/${product.id}`}
                    className="flex h-32 items-center justify-center overflow-hidden rounded-lg bg-background dark:bg-dark-bg"
                  >
                    {firstImage ? (
                      <img
                        src={firstImage}
                        alt={product.name}
                        className="size-full object-contain p-2"
                      />
                    ) : (
                      <i className="bx bx-capsule text-5xl text-primary"></i>
                    )}
                  </Link>

                  {/* PRODUCT INFO */}
                  <div className="min-w-0">
                    <Link to={`/products/${product.id}`}>
                      <h2 className="text-lg font-semibold transition hover:text-primary">
                        {product.name}
                      </h2>
                    </Link>

                    <p className="mt-1 font-semibold text-primary">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      Available Stock: {product.stock}
                    </p>

                    {maximumQuantityReached && (
                      <span className="mt-2 inline-block rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent">
                        Maximum available quantity reached
                      </span>
                    )}
                  </div>

                  {/* QUANTITY */}
                  <div className="flex flex-col gap-3 sm:items-end">
                    <div className="inline-flex w-fit items-center overflow-hidden rounded-lg border border-border dark:border-white/10">
                      <button
                        className={qtyBtn}
                        aria-label="Decrease quantity"
                        disabled={item.quantity <= 1 || isProcessing}
                        onClick={() =>
                          handleQuantityChange(product.id, item.quantity - 1)
                        }
                      >
                        <i className="bx bx-minus"></i>
                      </button>

                      <span className="flex h-9 min-w-10 items-center justify-center px-2 text-sm font-semibold">
                        {isProcessing ? (
                          <Spinner className="size-4 text-primary" />
                        ) : (
                          item.quantity
                        )}
                      </span>

                      <button
                        className={qtyBtn}
                        aria-label="Increase quantity"
                        disabled={maximumQuantityReached || isProcessing}
                        onClick={() =>
                          handleQuantityChange(product.id, item.quantity + 1)
                        }
                      >
                        <i className="bx bx-plus"></i>
                      </button>
                    </div>

                    <p className="text-sm text-muted">
                      Subtotal:{" "}
                      <strong className="text-base text-text dark:text-dark-text">
                        ₹{Number(item.subTotal).toLocaleString("en-IN")}
                      </strong>
                    </p>

                    <button
                      className="btn btn-danger btn-sm"
                      disabled={isProcessing}
                      onClick={() => handleRemove(product.id)}
                    >
                      <i className="bx bx-trash"></i>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ORDER SUMMARY */}
          <aside className="card p-6 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold">Order Summary</h2>

            <hr className="my-4 border-border dark:border-white/10" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Total Items</span>
                <strong>{cartCount}</strong>
              </div>

              <div className="flex justify-between">
                <span className="text-muted">Number of Products</span>
                <strong>{cart.items.length}</strong>
              </div>
            </div>

            <hr className="my-4 border-border dark:border-white/10" />

            <div className="mb-6 flex items-center justify-between">
              <span className="text-lg font-bold">Total Amount</span>
              <span className="text-2xl font-bold text-primary">
                ₹{Number(cart.totalAmount).toLocaleString("en-IN")}
              </span>
            </div>

            {/* DELIVERY ADDRESS */}
            <DeliveryDetails user={user} />

            {/* PAYMENT METHOD */}
            <PaymentMethodSelector
              value={paymentMethod}
              onChange={setPaymentMethod}
              disabled={paymentLoading}
            />

            {/* CHECKOUT BUTTON */}
            <button
              className="btn btn-primary btn-lg w-full"
              disabled={paymentLoading || missingDelivery}
              onClick={paymentMethod === "COD" ? startCodOrder : startCheckout}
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
                  Proceed to Pay
                </>
              )}
            </button>

            {/* CLEAR CART */}
            <button
              className="btn btn-danger mt-3 w-full"
              disabled={clearingCart || paymentLoading}
              onClick={handleClearCart}
            >
              {clearingCart ? (
                <>
                  <Spinner className="size-4" />
                  Clearing...
                </>
              ) : (
                <>
                  <i className="bx bx-trash"></i>
                  Clear Cart
                </>
              )}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Cart;
