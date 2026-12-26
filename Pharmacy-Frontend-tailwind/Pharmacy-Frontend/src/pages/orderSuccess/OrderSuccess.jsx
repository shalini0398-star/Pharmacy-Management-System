import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.jsx";
import { getOrderById } from "../../service/OrderService.jsx";
import Alert from "../../components/ui/Alert.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import PageLoader from "../../components/ui/PageLoader.jsx";

const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

function OrderSuccess() {
  const { id } = useParams();

  const { isAuthenticated, loading: authLoading } = useContext(AuthContext);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const loadOrder = async () => {
      const token = localStorage.getItem("authToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getOrderById(id, token);

        setOrder(response.data);
      } catch (error) {
        setError(error.response?.data?.message || "Unable to load order");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id, isAuthenticated, authLoading]);

  if (authLoading) {
    return <PageLoader />;
  }

  // NOT LOGGED IN
  if (!isAuthenticated) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon="bx-lock-alt"
          title="Login Required"
          text="Please login to view this order."
        >
          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
        </EmptyState>
      </div>
    );
  }

  if (loading) {
    return <PageLoader text="Loading your order..." />;
  }

  // ERROR
  if (error) {
    return (
      <div className="page-container max-w-2xl py-10">
        <Alert>{error}</Alert>

        <Link to="/products" className="btn btn-primary mt-4">
          Continue Shopping
        </Link>
      </div>
    );
  }

  // ORDER NOT COMPLETE (online payment never finished)
  const isCod = order?.paymentMethod === "COD";

  // a COD order is complete when placed; an online order only once paid
  if (!order || (!isCod && order.status === "PENDING")) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon="bx-time-five"
          title="Payment Not Completed"
          text="This order has not been successfully paid yet."
        >
          <Link to="/cart" className="btn btn-primary">
            Return to Cart
          </Link>
        </EmptyState>
      </div>
    );
  }

  // SUCCESS PAGE
  return (
    <div className="page-container max-w-2xl py-10">
      <div className="card p-6 shadow-lg sm:p-10">
        {/* SUCCESS HEADING */}
        <div className="mb-8 text-center">
          <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary/10 text-6xl text-primary">
            <i className="bx bx-check-circle"></i>
          </span>

          <h1 className="mt-4 text-3xl font-bold">
            {isCod ? "Order Placed!" : "Payment Successful!"}
          </h1>

          <p className="mt-1 text-muted">
            {isCod
              ? "Please keep the amount ready. You will pay in cash when your order is delivered."
              : "Thank you for your purchase."}
          </p>

          <span className="mt-3 inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-semibold text-primary">
            {isCod ? `CASH ON DELIVERY - ${order.status}` : order.status}
          </span>
        </div>

        {/* ORDER DETAILS */}
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-4 dark:border-white/10">
            <small className="text-muted">Order ID</small>
            <div className="mt-1 font-bold">#{order.id}</div>
          </div>

          <div className="rounded-lg border border-border p-4 dark:border-white/10">
            <small className="text-muted">Order Date</small>
            <div className="mt-1 font-bold">
              {new Date(order.createdAt).toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        <h2 className="mb-3 text-lg font-bold">Purchased Products</h2>

        {/* ORDER ITEMS */}
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border dark:divide-white/10 dark:border-white/10">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 px-4 py-3"
            >
              <div className="min-w-0">
                <h3 className="font-semibold">{item.productName}</h3>
                <small className="text-muted">
                  {money(item.unitPrice)} × {item.quantity}
                </small>
              </div>

              <strong>{money(item.subTotal)}</strong>
            </li>
          ))}
        </ul>

        {/* TOTAL */}
        <div className="mt-6 flex items-center justify-between border-t border-border pt-5 dark:border-white/10">
          <span className="text-lg font-bold">
            {isCod ? "Amount to pay on delivery" : "Total Paid"}
          </span>
          <span className="text-3xl font-bold text-primary">
            {money(order.totalAmount)}
          </span>
        </div>

        {/* PAYMENT ID */}
        {order.razorpayPaymentId && (
          <div className="mt-5 rounded-lg border border-border bg-background/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
            <small className="text-muted">Razorpay Payment ID</small>
            <div className="mt-0.5 font-semibold break-all">
              {order.razorpayPaymentId}
            </div>
          </div>
        )}

        {/* BUTTONS */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/products" className="btn btn-primary btn-lg">
            <i className="bx bx-shopping-bag"></i>
            Continue Shopping
          </Link>

          <Link to="/orders" className="btn btn-outline btn-lg">
            <i className="bx bx-receipt"></i>
            My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;
