import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "../../components/productCard/ProductCard.jsx";
import SearchBar from "../../components/searchBar/SearchBar.jsx";

import { CONTACT } from "../../constants/contact.js";
import { getCategories } from "../../service/categoryService.jsx";
import { getAllProducts } from "../../service/productService.jsx";

// Plain facts about how the store works (no marketing claims)
const reasons = [
  {
    icon: "bx-check-shield",
    title: "Genuine",
    text: "Medicines and healthcare products from trusted manufacturers",
  },
  {
    icon: "bx-credit-card",
    title: "Flexible payment",
    text: "Pay online, or pay in cash when your order is delivered",
  },
  {
    icon: "bx-receipt",
    title: "Track orders",
    text: "See the status of every order in My Orders",
  },
];

// A line with a title in the middle, e.g. "—— PLACE YOUR ORDER ——"
function Divider({ children }) {
  return (
    <div className="flex items-center gap-4">
      <span className="h-px flex-1 bg-border dark:bg-white/10"></span>
      <h2 className="text-xs font-semibold tracking-[0.25em] text-muted uppercase sm:text-sm">
        {children}
      </h2>
      <span className="h-px flex-1 bg-border dark:bg-white/10"></span>
    </div>
  );
}

const orderCardClass =
  "flex items-center gap-4 rounded-2xl bg-primary/5 px-5 py-5 text-left transition hover:bg-primary/10 sm:px-6 dark:bg-white/5 dark:hover:bg-white/10";

const orderIconClass =
  "flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface text-2xl text-primary shadow-sm dark:bg-dark-surface";

function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          getAllProducts("", 0, 8),
          getCategories().catch(() => ({ data: [] })),
        ]);

        if (cancelled) {
          return;
        }

        setProducts(productResponse.data?.content ?? []);
        setCategories(categoryResponse.data ?? []);
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError(true);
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
  }, []);

  return (
    <div>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden border-b border-border bg-primary/5 dark:border-white/10 dark:bg-white/[0.03]">
        {/* big pale shapes in the background */}
        <i
          aria-hidden="true"
          className="bx bx-capsule pointer-events-none absolute top-1/2 -left-10 hidden -translate-y-1/2 -rotate-45 text-[15rem] leading-none text-primary/10 md:block"
        ></i>
        <i
          aria-hidden="true"
          className="bx bx-plus-medical pointer-events-none absolute top-1/2 -right-10 hidden -translate-y-1/2 rotate-12 text-[15rem] leading-none text-primary/10 md:block"
        ></i>

        <div className="page-container relative py-14 text-center sm:py-20">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            Order medicines online
          </h1>

          <p className="mt-3 text-muted">
            Search the catalogue, add to your cart and pay online or on delivery
          </p>

          <div className="mx-auto mt-8 max-w-2xl">
            <SearchBar size="lg" placeholder="Search for a medicine" />
          </div>

          {loading && (
            <div aria-hidden="true" className="mt-5 flex min-h-9 items-center justify-center gap-2">
              {[0, 1, 2].map((item) => (
                <span
                  key={item}
                  className="h-8 w-24 animate-pulse rounded-full bg-border dark:bg-white/10"
                ></span>
              ))}
            </div>
          )}

          {!loading && categories.length > 0 && (
            <div className="mt-5 flex min-h-9 flex-wrap items-center justify-center gap-2 text-sm">
              <span className="text-muted">Popular:</span>

              {categories.slice(0, 5).map((category) => (
                <Link
                  key={category.id}
                  to={`/categories?category=${encodeURIComponent(category.name)}`}
                  className="rounded-full border border-border bg-surface px-3 py-1 transition hover:border-primary hover:text-primary dark:border-white/10 dark:bg-dark-surface"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= PLACE YOUR ORDER ================= */}
      <section className="page-container py-12">
        <Divider>Place your order</Divider>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {/* phone number is shown only when it is filled in src/constants/contact.js */}
          {CONTACT.phone ? (
            <a href={`tel:${CONTACT.phone.replace(/\s+/g, "")}`} className={orderCardClass}>
              <span className={orderIconClass}>
                <i className="bx bx-phone-call"></i>
              </span>
              <span className="text-lg">
                <strong className="font-semibold">Call {CONTACT.phone}</strong>{" "}
                <span className="text-muted">to place order</span>
              </span>
            </a>
          ) : (
            <Link to="/contact" className={orderCardClass}>
              <span className={orderIconClass}>
                <i className="bx bx-message-dots"></i>
              </span>
              <span className="text-lg">
                <span className="text-muted">Need help?</span>{" "}
                <strong className="font-semibold">Send us a message</strong>
              </span>
            </Link>
          )}

          <Link to="/categories" className={orderCardClass}>
            <span className={orderIconClass}>
              <i className="bx bx-category"></i>
            </span>
            <span className="text-lg">
              <span className="text-muted">Shop by</span>{" "}
              <strong className="font-semibold">category</strong>
            </span>
          </Link>
        </div>
      </section>

      {/* ================= WHY MEDICARE ================= */}
      <section className="page-container pb-12">
        <div className="card grid gap-6 p-5 sm:p-6 lg:grid-cols-[16rem_1fr]">
          <div className="flex flex-col items-center justify-center rounded-xl bg-primary/10 px-6 py-8 text-center text-primary">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-primary text-4xl text-white">
              <i className="bx bx-plus-medical"></i>
            </span>
            <p className="mt-3 text-xl font-semibold">MediCare</p>
            <p className="text-sm opacity-80">Your online pharmacy</p>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-semibold">Why order from MediCare</h2>

              <Link to="/about" className="text-sm font-medium text-primary hover:underline">
                Learn more
              </Link>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {reasons.map((reason) => (
                <div key={reason.title} className="flex gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl text-primary">
                    <i className={`bx ${reason.icon}`}></i>
                  </span>

                  <div>
                    <h3 className="font-semibold">{reason.title}</h3>
                    <p className="mt-0.5 text-sm text-muted">{reason.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-accent/15 px-4 py-3 text-center text-sm">
              <i className="bx bx-plus-medical text-lg text-accent"></i>
              Medicines that need a prescription carry an
              <strong className="font-semibold">Rx</strong> tag
            </p>
          </div>
        </div>
      </section>

      {/* ================= SHOP BY CATEGORY ================= */}
      {loading && (
        <section aria-hidden="true" className="page-container pb-12">
          <Divider>Shop by category</Divider>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-lg bg-border dark:bg-white/10"
              ></div>
            ))}
          </div>
        </section>
      )}

      {!loading && categories.length > 0 && (
        <section className="page-container pb-12">
          <Divider>Shop by category</Divider>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/categories?category=${encodeURIComponent(category.name)}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium transition hover:border-primary hover:text-primary dark:border-white/10 dark:bg-dark-surface"
              >
                <span className="truncate">{category.name}</span>
                <i className="bx bx-chevron-right text-lg text-muted"></i>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ================= LATEST MEDICINES ================= */}
      <section className="page-container pb-14">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Latest medicines</h2>

          <Link to="/products" className="text-sm font-medium text-primary hover:underline">
            View all
          </Link>
        </div>

        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-xl bg-border dark:bg-white/10"
              ></div>
            ))}
          </div>
        )}

        {!loading && error && (
          <p className="card p-6 text-center text-muted">
            Medicines could not be loaded right now. Please try again later.
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="card p-6 text-center text-muted">
            No medicines have been added yet.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
