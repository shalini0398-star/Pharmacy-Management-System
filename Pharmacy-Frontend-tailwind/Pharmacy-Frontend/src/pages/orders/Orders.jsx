import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.jsx";
import { cancelOrder, getMyOrders } from "../../service/OrderService.jsx";
import Alert from "../../components/ui/Alert.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import PageLoader from "../../components/ui/PageLoader.jsx";
import Spinner from "../../components/ui/Spinner.jsx";

const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

const statusClass = (status) => {
  switch (status) {
    case "PAID":
    case "DELIVERED":
      return "bg-primary/10 text-primary";
    case "SHIPPED":
      return "bg-secondary/10 text-secondary";
    case "CANCELLED":
      return "bg-red-500/10 text-red-600 dark:text-red-400";
    default:
      return "bg-accent/15 text-accent";
  }
};

function Orders() {
  const { isAuthenticated, loading: authLoading } = useContext(AuthContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [notice, setNotice] = useState("");

  // =================================
  // CANCEL A CASH ON DELIVERY ORDER
  // =================================

  const handleCancel = async (order) => {
    if (
      !window.confirm(
        `Cancel order #${order.id}? This cannot be undone.`
      )
    ) {
      return;
    }

    const token = localStorage.getItem("authToken");

    setError("");
    setNotice("");
    setCancellingId(order.id);

    try {
      const response = await cancelOrder(order.id, token);

      setOrders((prev) =>
        prev.map((item) => (item.id === order.id ? response.data : item))
      );

      setNotice(`Order #${order.id} has been cancelled.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel the order");
    } finally {
      setCancellingId(null);
    }
  };

  // =================================
  // LOAD ORDERS
  // =================================

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const loadOrders = async () => {
      const token = localStorage.getItem("authToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getMyOrders(token);

        setOrders(response.data);
      } catch (error) {
        setError(error.response?.data?.message || "Unable to load your orders");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [isAuthenticated, authLoading]);

  if (authLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon="bx-receipt"
          title="Login Required"
          text="Please login to view your orders."
        >
          <Link to="/login" className="btn btn-primary">
            <i className="bx bx-log-in"></i>
            Login
          </Link>
        </EmptyState>
      </div>
    );
  }

  if (loading) {
    return <PageLoader text="Loading your orders..." />;
  }

  return (
    <div className="page-container max-w-4xl py-10">
      {/* PAGE HEADING */}
      <div className="mb-8 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-lg bg-primary/10 text-4xl text-primary">
          <i className="bx bx-receipt"></i>
        </span>

        <h1 className="mt-3 text-3xl font-bold">My Orders</h1>

        <p className="text-muted">View your previous successful purchases</p>
      </div>

      {error && <Alert className="mb-6">{error}</Alert>}
      {notice && (
        <Alert type="success" className="mb-6">
          {notice}
        </Alert>
      )}

      {/* NO ORDERS */}
      {!error && orders.length === 0 && (
        <EmptyState
          icon="bx-shopping-bag"
          title="No Orders Yet"
          text="You have not completed any purchases yet."
        >
          <Link to="/products" className="btn btn-primary">
            <i className="bx bx-store"></i>
            Browse Medicines
          </Link>
        </EmptyState>
      )}

      {/* ORDERS */}
      {!error && orders.length > 0 && (
        <div className="space-y-6">
          {orders.map((order) => (
            <article key={order.id} className="card overflow-hidden">
              {/* ORDER HEADER */}
              <div className="grid gap-4 border-b border-border bg-background/60 p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10 dark:bg-white/5">
                <div>
                  <small className="text-muted">Order ID</small>
                  <div className="font-bold">#{order.id}</div>
                </div>

                <div>
                  <small className="text-muted">Order Date</small>
                  <div className="font-semibold">
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </div>
                </div>

                <div>
                  <small className="block text-muted">Status</small>
                  <span
                    className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${statusClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="lg:text-right">
                  <small className="text-muted">
                    {order.paymentMethod === "COD" && order.status !== "DELIVERED"
                      ? "Pay on Delivery"
                      : "Total"}
                  </small>
                  <div className="text-xl font-bold text-primary">
                    {money(order.totalAmount)}
                  </div>
                </div>
              </div>

              {/* ORDER ITEMS */}
              <div className="p-5">
                <h2 className="mb-3 font-bold">Products</h2>

                <ul className="divide-y divide-border dark:divide-white/10">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="grid gap-3 py-3 sm:grid-cols-[1fr_6rem_5rem_7rem] sm:items-center"
                    >
                      <div className="min-w-0">
                        <h3 className="font-semibold">{item.productName}</h3>
                        <small className="text-muted">
                          Product ID: {item.productId}
                        </small>
                      </div>

                      <div>
                        <small className="block text-muted">Price</small>
                        {money(item.unitPrice)}
                      </div>

                      <div>
                        <small className="block text-muted">Quantity</small>
                        {item.quantity}
                      </div>

                      <div className="sm:text-right">
                        <small className="block text-muted">Subtotal</small>
                        <strong>{money(item.subTotal)}</strong>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* PAYMENT METHOD + CANCEL */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted">
                    Payment:{" "}
                    <span className="font-medium text-text dark:text-dark-text">
                      {order.paymentMethod === "COD"
                        ? "Cash on Delivery"
                        : "Paid online"}
                    </span>
                  </p>

                  {order.paymentMethod === "COD" &&
                    order.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => handleCancel(order)}
                        disabled={cancellingId === order.id}
                        className="btn btn-danger btn-sm"
                      >
                        {cancellingId === order.id ? (
                          <Spinner className="size-3" />
                        ) : (
                          <i className="bx bx-x-circle"></i>
                        )}
                        Cancel order
                      </button>
                    )}
                </div>

                {/* PAYMENT INFORMATION */}
                {order.razorpayPaymentId && (
                  <div className="mt-4 rounded-lg border border-border bg-background/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                    <small className="text-muted">Payment ID</small>
                    <div className="mt-0.5 font-semibold break-all">
                      {order.razorpayPaymentId}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
