import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../../components/productCard/ProductCard.jsx";
import Alert from "../../components/ui/Alert.jsx";

import { getAllProducts } from "../../service/productService.jsx";

// Builds a compact page list such as: 1 … 4 5 6 … 12
function getPageList(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  const pages = new Set([
    0,
    totalPages - 1,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  const sorted = [...pages]
    .filter((page) => page >= 0 && page < totalPages)
    .sort((a, b) => a - b);

  const result = [];

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      result.push("gap-" + page);
    }

    result.push(page);
  });

  return result;
}

const pageBtn =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-lg border border-border bg-surface px-3 text-sm font-medium transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:text-inherit dark:border-white/10 dark:bg-dark-surface";

// Number of medicines per page
const PAGE_SIZE = 8;

function Products() {
  // keyword + page live in the URL, so the navbar search, refresh and
  // the browser back button all keep working:  /products?keyword=para&page=2
  const [searchParams, setSearchParams] = useSearchParams();

  const keyword = searchParams.get("keyword") ?? "";

  // URL page is 1-based, backend page is 0-based
  const currentPage = Math.max(0, (parseInt(searchParams.get("page"), 10) || 1) - 1);

  // Products received from backend
  const [products, setProducts] = useState([]);

  // Total number of pages returned by Spring Boot
  const [totalPages, setTotalPages] = useState(0);

  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      setLoading(true);

      setError("");

      try {
        const response = await getAllProducts(keyword, currentPage, PAGE_SIZE);

        if (cancelled) {
          return;
        }

        // Products are inside content
        setProducts(response.data.content);

        setTotalPages(response.data.totalPages);

        setTotalProducts(response.data.totalElements);
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError("Unable to load medicines");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [keyword, currentPage]);

  const updateParams = (nextKeyword, nextPage) => {
    const params = {};

    if (nextKeyword) {
      params.keyword = nextKeyword;
    }

    if (nextPage > 0) {
      params.page = String(nextPage + 1);
    }

    setSearchParams(params);
  };

  const handleClearSearch = () => {
    updateParams("", 0);
  };

  const handlePageChange = (pageNumber) => {
    updateParams(keyword, pageNumber);

    // Move user to top of page
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const firstItem = currentPage * PAGE_SIZE + 1;
  const lastItem = currentPage * PAGE_SIZE + products.length;

  return (
    <div>
      {/* ================= HEADER ================= */}
      <section className="border-b border-border bg-surface py-10 dark:border-white/10 dark:bg-dark-surface">
        <div className="page-container text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Our Medicines</h1>

          <p className="mt-2 text-muted">
            Browse genuine medicines and healthcare products.
          </p>
        </div>
      </section>

      {/* ================= LISTING ================= */}
      <section className="page-container py-10">
        {/* ERROR MESSAGE */}
        {error && <Alert className="mb-6">{error}</Alert>}

        {/* RESULT SUMMARY */}
        {!error && !loading && products.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
            <span>
              {keyword ? (
                <>
                  Results for{" "}
                  <strong className="text-text dark:text-dark-text">
                    "{keyword}"
                  </strong>{" "}
                  &middot;{" "}
                </>
              ) : null}
              Showing{" "}
              <strong className="text-text dark:text-dark-text">
                {firstItem}-{lastItem}
              </strong>{" "}
              of{" "}
              <strong className="text-text dark:text-dark-text">
                {totalProducts}
              </strong>{" "}
              medicines
            </span>

            {keyword && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <i className="bx bx-x text-lg"></i>
                Clear search
              </button>
            )}
          </div>
        )}

        {/* LOADING SKELETONS */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: PAGE_SIZE }, (_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-lg bg-border dark:bg-white/10"
              ></div>
            ))}
          </div>
        )}

        {/* NO PRODUCTS */}
        {!loading && !error && products.length === 0 && (
          <div className="card mx-auto max-w-lg px-6 py-12 text-center">
            <i className="bx bx-search-alt text-6xl text-primary"></i>

            <h3 className="mt-4 text-xl font-semibold">No medicines found</h3>

            <p className="mt-1.5 text-muted">
              {keyword
                ? `We couldn't find anything for "${keyword}". Try a different name.`
                : "Medicines will appear here once they are added."}
            </p>

            {keyword && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="btn btn-primary mt-6"
              >
                Show all medicines
              </button>
            )}
          </div>
        )}

        {/* PRODUCT CARDS */}
        {!loading && !error && products.length > 0 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <nav
                className="mt-10 flex flex-wrap items-center justify-center gap-2"
                aria-label="Product pagination"
              >
                <button
                  className={pageBtn}
                  disabled={currentPage === 0}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  <i className="bx bx-chevron-left text-lg"></i>
                  <span className="hidden sm:inline">Previous</span>
                </button>

                {getPageList(currentPage, totalPages).map((item) =>
                  typeof item === "string" ? (
                    <span key={item} className="px-1 text-muted">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      className={
                        currentPage === item
                          ? "inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-primary bg-primary px-3 text-sm font-semibold text-white"
                          : pageBtn
                      }
                      aria-current={currentPage === item ? "page" : undefined}
                      onClick={() => handlePageChange(item)}
                    >
                      {item + 1}
                    </button>
                  )
                )}

                <button
                  className={pageBtn}
                  disabled={currentPage === totalPages - 1}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  <span className="hidden sm:inline">Next</span>
                  <i className="bx bx-chevron-right text-lg"></i>
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default Products;
