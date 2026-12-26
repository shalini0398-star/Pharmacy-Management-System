import { useEffect, useState } from "react";

import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";

import { getAdminOrders, updateOrderStatus } from "../../service/adminService";

const STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

const statusClass = (status) => {
  switch (status) {
    case "DELIVERED":
    case "PAID":
      return "bg-primary/10 text-primary";
    case "SHIPPED":
      return "bg-secondary/10 text-secondary";
    case "CANCELLED":
      return "bg-red-500/10 text-red-600 dark:text-red-400";
    default:
      return "bg-accent/15 text-accent";
  }
};

const paymentLabel = (method) =>
  method === "COD" ? "Cash on Delivery" : "Online (Razorpay)";

function AdminOrders() {
  const token = localStorage.getItem("authToken");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("ALL");
  const [openId, setOpenId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await getAdminOrders(token);

        if (!cancelled) {
          setOrders(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load orders");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleStatusChange = async (order, status) => {
    if (status === order.status) {
      return;
    }

    if (
      status === "CANCELLED" &&
      !window.confirm(
        `Cancel order #${order.id}? The stock will be returned. A cancelled order can't be changed again.`
      )
    ) {
      return;
    }

    setError("");
    setUpdatingId(order.id);

    try {
      const response = await updateOrderStatus(order.id, status, token);

      setOrders((prev) =>
        prev.map((item) => (item.id === order.id ? response.data : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update the order");
    } finally {
      setUpdatingId(null);
    }
  };

  const visible =
    filter === "ALL" ? orders : orders.filter((order) => order.status === filter);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {visible.length} order{visible.length !== 1 ? "s" : ""}
        </p>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter by status"
          className="input w-auto"
        >
          <option value="ALL">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {error && <Alert className="mb-4">{error}</Alert>}

      {loading && (
        <div className="py-16 text-center text-primary">
          <Spinner className="size-7" />
        </div>
      )}

      {!loading && visible.length === 0 && !error && (
        <div className="card p-10 text-center text-muted">No orders found.</div>
      )}

      <div className="space-y-4">
        {visible.map((order) => {
          const open = openId === order.id;

          return (
            <article key={order.id} className="card overflow-hidden">
              {/* SUMMARY ROW */}
              <div className="grid items-center gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[5rem_1fr_9rem_10rem_11rem_auto]">
                <div>
                  <small className="text-muted">Order</small>
                  <p className="font-bold">#{order.id}</p>
                </div>

                <div className="min-w-0">
                  <small className="text-muted">Customer</small>
                  <p className="truncate font-medium">{order.customerName}</p>
                  {order.customerMobile && (
                    <p className="truncate text-xs text-muted">
                      {order.customerMobile}
                    </p>
                  )}
                </div>

                <div>
                  <small className="text-muted">Total</small>
                  <p className="font-bold text-primary">
                    {money(order.totalAmount)}
                  </p>
                </div>

                <div>
                  <small className="text-muted">Payment</small>
                  <p className="text-sm">{paymentLabel(order.paymentMethod)}</p>
                </div>

                <div>
                  <small className="block text-muted">Status</small>

                  <div className="mt-1 flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order, e.target.value)}
                      disabled={
                        updatingId === order.id || order.status === "CANCELLED"
                      }
                      aria-label={`Status of order ${order.id}`}
                      className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold outline-none disabled:opacity-70 ${statusClass(
                        order.status
                      )}`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status} className="text-text">
                          {status}
                        </option>
                      ))}
                    </select>

                    {updatingId === order.id && (
                      <Spinner className="size-4 text-primary" />
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : order.id)}
                  className="btn btn-ghost btn-sm justify-self-start lg:justify-self-end"
                  aria-expanded={open}
                >
                  {open ? "Hide" : "Details"}
                  <i className={`bx ${open ? "bx-chevron-up" : "bx-chevron-down"}`}></i>
                </button>
              </div>

              {/* DETAILS */}
              {open && (
                <div className="grid gap-6 border-t border-border p-4 md:grid-cols-2 dark:border-white/10">
                  <div>
                    <h3 className="mb-2 text-sm font-semibold">Items</h3>

                    <ul className="divide-y divide-border text-sm dark:divide-white/10">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between gap-3 py-2"
                        >
                          <span>
                            {item.productName}{" "}
                            <span className="text-muted">× {item.quantity}</span>
                          </span>
                          <span className="font-medium">{money(item.subTotal)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-sm">
                    <h3 className="mb-2 font-semibold">Customer & delivery</h3>

                    <dl className="space-y-1">
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-muted">Name</dt>
                        <dd>{order.customerName}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-muted">Mobile</dt>
                        <dd>{order.customerMobile || "-"}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-muted">Email</dt>
                        <dd className="break-all">{order.customerEmail || "-"}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-muted">Address</dt>
                        <dd>{order.customerAddress || "-"}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 text-muted">Placed</dt>
                        <dd>{new Date(order.createdAt).toLocaleString("en-IN")}</dd>
                      </div>
                      {order.razorpayPaymentId && (
                        <div className="flex gap-2">
                          <dt className="w-20 shrink-0 text-muted">Payment ID</dt>
                          <dd className="break-all">{order.razorpayPaymentId}</dd>
                        </div>
                      )}
                    </dl>

                    {order.paymentMethod !== "COD" && (
                      <p className="mt-3 text-xs text-muted">
                        Cancelling an online order returns the stock only. Any
                        refund has to be made from your Razorpay dashboard.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!loading && orders.length > 0 && (
        <p className="mt-4 text-xs text-muted">
          Online payments that were started but never paid are not listed.
        </p>
      )}
    </div>
  );
}

export default AdminOrders;
