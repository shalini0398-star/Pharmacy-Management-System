import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../../components/productCard/ProductCard.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Spinner from "../../components/ui/Spinner.jsx";

import { getCategories } from "../../service/categoryService.jsx";
import { getAllProducts } from "../../service/productService.jsx";

const PAGE_SIZE = 12;

function Categories() {
  const [searchParams, setSearchParams] = useSearchParams();

  // selected category name lives in the URL: /categories?category=Pain%20Relief
  const selectedName = searchParams.get("category") ?? "";

  const [categories, setCategories] = useState([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const selectedCategory = categories.find(
    (category) => category.name === selectedName
  );

  // ---------------- categories (once) ----------------

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const response = await getCategories();

        if (!cancelled) {
          setCategories(response.data ?? []);
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError("Unable to load categories");
        }
      } finally {
        if (!cancelled) {
          setCategoriesLoaded(true);
        }
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // ---------------- first page of products (when the category changes) ----------------

  useEffect(() => {
    // wait until we know which category the name in the URL belongs to
    if (!categoriesLoaded) {
      return;
    }

    let cancelled = false;

    const loadFirstPage = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getAllProducts(
          "",
          0,
          PAGE_SIZE,
          selectedCategory?.id
        );

        if (cancelled) {
          return;
        }

        setProducts(response.data.content);
        setPage(0);
        setTotalPages(response.data.totalPages);
        setTotalProducts(response.data.totalElements);
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError("Unable to load medicines");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadFirstPage();

    return () => {
      cancelled = true;
    };
  }, [categoriesLoaded, selectedCategory?.id]);

  // ---------------- next page ----------------

  const handleLoadMore = async () => {
    setLoadingMore(true);
    setError("");

    try {
      const response = await getAllProducts(
        "",
        page + 1,
        PAGE_SIZE,
        selectedCategory?.id
      );

      setProducts((prev) => [...prev, ...response.data.content]);
      setPage(page + 1);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      console.error(err);
      setError("Unable to load more medicines");
    } finally {
      setLoadingMore(false);
    }
  };

  const selectCategory = (name) => {
    setSearchParams(name ? { category: name } : {});
  };

  const chip = (active) =>
    `inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium transition ${
      active
        ? "border-primary bg-primary text-white"
        : "border-border bg-surface hover:border-primary hover:text-primary dark:border-white/10 dark:bg-dark-surface"
    }`;

  return (
    <div>
      <section className="border-b border-border bg-surface py-12 dark:border-white/10 dark:bg-dark-surface">
        <div className="page-container text-center">
          <h1 className="text-3xl font-semibold sm:text-4xl">Shop by Category</h1>

          <p className="mt-2 text-muted">
            Find the right medicines and healthcare products faster.
          </p>
        </div>
      </section>

      <section className="page-container py-10">
        {error && <Alert className="mb-6">{error}</Alert>}

        {/* CATEGORY CHIPS */}
        {categoriesLoaded && (
          <div className="mb-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => selectCategory("")}
              className={chip(!selectedName)}
            >
              All
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => selectCategory(category.name)}
                className={chip(selectedName === category.name)}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-xl bg-border dark:bg-white/10"
              ></div>
            ))}
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && products.length === 0 && (
          <div className="card mx-auto max-w-lg px-6 py-12 text-center">
            <i className="bx bx-capsule text-6xl text-primary"></i>

            <h3 className="mt-4 text-xl font-semibold">
              No medicines in this category yet
            </h3>

            <button
              type="button"
              onClick={() => selectCategory("")}
              className="btn btn-primary mt-6"
            >
              Show all medicines
            </button>
          </div>
        )}

        {/* PRODUCTS */}
        {!loading && products.length > 0 && (
          <>
            <p className="mb-6 text-sm text-muted">
              {selectedName && (
                <>
                  <strong className="text-text dark:text-dark-text">
                    {selectedName}
                  </strong>{" "}
                  &middot;{" "}
                </>
              )}
              Showing {products.length} of {totalProducts} medicine
              {totalProducts !== 1 ? "s" : ""}
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {page + 1 < totalPages && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="btn btn-ghost btn-lg"
                >
                  {loadingMore ? (
                    <>
                      <Spinner className="size-4" />
                      Loading...
                    </>
                  ) : (
                    "Load more"
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default Categories;
