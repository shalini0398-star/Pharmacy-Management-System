import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";

import { getAdminOrders, getAdminStats } from "../../service/adminService";

const LOW_STOCK_LIMIT = 10;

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

function Stat({ label, value, note, to }) {
  return (
    <Link to={to} className="card block p-5 transition hover:border-primary/50">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </Link>
  );
}

function AdminDashboard() {
  const token = localStorage.getItem("authToken");

  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [statsResult, ordersResult] = await Promise.allSettled([
        getAdminStats(token),
        getAdminOrders(token),
      ]);

      if (cancelled) {
        return;
      }

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value.data);
      } else {
        setError("The dashboard figures could not be loaded.");
      }

      if (ordersResult.status === "fulfilled") {
        setOrders(ordersResult.value.data);
      }

      setLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="py-20 text-center text-primary">
        <Spinner className="size-7" />
      </div>
    );
  }

  const lowStock = stats?.lowStock ?? [];

  return (
    <div className="space-y-8">
      {error && <Alert type="warning">{error}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Revenue"
          value={money(stats?.revenue ?? 0)}
          note="Paid and delivered orders"
          to="/admin/orders"
        />
        <Stat
          label="Orders"
          value={stats?.orders ?? 0}
          note={`${stats?.toProcess ?? 0} to process`}
          to="/admin/orders"
        />
        <Stat
          label="Products"
          value={stats?.products ?? 0}
          note={`${stats?.lowStockCount ?? 0} low on stock`}
          to="/admin/products"
        />
        <Stat
          label="Messages"
          value={stats?.messages ?? 0}
          note="From the contact form"
          to="/admin/messages"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        {/* RECENT ORDERS */}
        <section className="card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 dark:border-white/10">
            <h2 className="font-semibold">Recent orders</h2>

            <Link to="/admin/orders" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-border dark:divide-white/10">
              {orders.slice(0, 6).map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium">
                      #{order.id}{" "}
                      <span className="font-normal text-muted">
                        {order.customerName}
                      </span>
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-medium">{money(order.totalAmount)}</span>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* LOW STOCK */}
        <section className="card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 dark:border-white/10">
            <h2 className="font-semibold">Low stock</h2>

            <Link to="/admin/products" className="text-sm text-primary hover:underline">
              Manage
            </Link>
          </div>

          {lowStock.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">
              Every product has more than {LOW_STOCK_LIMIT} in stock.
            </p>
          ) : (
            <ul className="divide-y divide-border dark:divide-white/10">
              {lowStock.slice(0, 6).map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                >
                  <span className="truncate">{product.name}</span>

                  <span
                    className={`shrink-0 font-medium ${
                      product.stock <= 0 ? "text-red-600" : "text-accent"
                    }`}
                  >
                    {product.stock <= 0 ? "Out of stock" : `${product.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
