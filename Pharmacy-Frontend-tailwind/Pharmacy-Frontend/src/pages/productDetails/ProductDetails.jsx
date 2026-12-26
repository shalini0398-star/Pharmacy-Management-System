import { useContext, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getProductById } from "../../service/productService.jsx";

import { AuthContext } from "../../context/AuthContext.jsx";
import { CartContext } from "../../context/CartContext.jsx";

import AddToCartButton from "../../components/addToCartButton/AddToCartButton.jsx";
import Alert from "../../components/ui/Alert.jsx";
import PageLoader from "../../components/ui/PageLoader.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import { resolveImageUrl } from "../../utils/image.js";
import { MAX_CART_QUANTITY } from "../../constants/cart.js";

const trustPoints = [
  { icon: "bx-shield-quarter", text: "100% genuine medicines" },
  { icon: "bx-credit-card", text: "Safe & secure payments" },
  { icon: "bx-package", text: "Fast delivery to your door" },
];

// Quantity dropdown: 1 ... min(stock, 6) (always includes the current value)
function QuantitySelect({ value, max, disabled, onChange, id }) {
  const limit = Math.max(1, Math.min(max, MAX_CART_QUANTITY));
  const options = Array.from({ length: Math.max(limit, value) }, (_, i) => i + 1);

  return (
    <select
      id={id}
      aria-label="Quantity"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
      className="h-11 w-24 cursor-pointer rounded-lg border border-primary bg-surface px-3 font-semibold text-primary outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-dark-surface"
    >
      {options.map((n) => (
        <option key={n} value={n}>
          {n}
        </option>
      ))}
    </select>
  );
}

function ProductDetails() {
  const { id } = useParams();

  const { isAuthenticated } = useContext(AuthContext);

  const { cart, updateQuantity, removeFromCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // gallery
  const [activeImage, setActiveImage] = useState(0);

  // image URLs that failed to load -> show placeholder instead
  const [failedImages, setFailedImages] = useState({});

  // cart actions done from this page (change quantity / remove)
  const [cartBusy, setCartBusy] = useState(false);

  const [cartError, setCartError] = useState("");

  const thumbsRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      setActiveImage(0);
      setCartError("");

      try {
        const response = await getProductById(id);

        if (!cancelled) {
          setProduct(response.data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.response?.data?.message || "Unable to load product"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <PageLoader text="Loading product..." />;
  }

  if (error || !product) {
    return (
      <div className="page-container py-10">
        <Alert>{error || "Unable to load product"}</Alert>

        <Link to="/products" className="btn btn-outline mt-4">
          <i className="bx bx-arrow-back"></i>
          Back to Products
        </Link>
      </div>
    );
  }

  // uploaded images are relative ("/uploads/..."), so the backend address is added
  const images = (
    product.imageUrl ? [product.imageUrl] : product.imageUrls ?? []
  ).map(resolveImageUrl);
  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 10;

  const currentImage = images[activeImage];
  const showImage = Boolean(currentImage) && !failedImages[currentImage];

  // Is this medicine already in the cart?
  const cartItem = cart.items.find((item) => item.product?.id === product.id);
  const inCartQuantity = cartItem?.quantity ?? 0;
  const inCart = isAuthenticated && inCartQuantity > 0;

  const goToImage = (index) => {
    setActiveImage(index);

    thumbsRef.current?.children[index]?.scrollIntoView({
      behavior: "smooth",
      inline: "nearest",
      block: "nearest",
    });
  };

  const handleCartQuantity = async (nextQuantity) => {
    setCartError("");
    setCartBusy(true);

    try {
      await updateQuantity(product.id, nextQuantity);
    } catch (error) {
      setCartError(
        error.response?.data?.message ||
          error.message ||
          "Unable to update cart"
      );
    } finally {
      setCartBusy(false);
    }
  };

  const handleRemoveFromCart = async () => {
    setCartError("");
    setCartBusy(true);

    try {
      await removeFromCart(product.id);
    } catch (error) {
      setCartError(
        error.response?.data?.message ||
          error.message ||
          "Unable to remove from cart"
      );
    } finally {
      setCartBusy(false);
    }
  };

  // Only real fields from the backend are listed here
  const details = [
    product.manufacturer && ["Manufacturer", product.manufacturer],
    product.category?.name && ["Category", product.category.name],
    [
      "Prescription",
      product.prescriptionRequired ? "Required" : "Not required",
    ],
    product.expiryDate && [
      "Expiry date",
      new Date(product.expiryDate).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      }),
    ],
  ].filter(Boolean);

  return (
    <div className="page-container max-w-6xl py-8">
      {/* BREADCRUMB */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted"
      >
        <Link to="/" className="hover:text-primary">
          Home
        </Link>
        <i className="bx bx-chevron-right"></i>
        <Link to="/products" className="hover:text-primary">
          Medicines
        </Link>
        <i className="bx bx-chevron-right"></i>
        <span className="truncate font-medium text-text dark:text-dark-text">
          {product.name}
        </span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        {/* ================= LEFT: IMAGES ================= */}
        <div className="lg:sticky lg:top-24">
          <div className="card overflow-hidden p-4">
            <div className="relative flex aspect-[4/3] items-center justify-center rounded-lg bg-white">
              {showImage ? (
                <img
                  src={currentImage}
                  alt={`${product.name} ${activeImage + 1}`}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [currentImage]: true }))
                  }
                  className="size-full object-contain p-2"
                />
              ) : (
                <span className="flex size-full flex-col items-center justify-center gap-2 rounded-lg bg-primary/10 text-primary">
                  <i className="bx bx-capsule text-8xl"></i>
                  {Boolean(currentImage) && (
                    <small className="text-muted">Image not available</small>
                  )}
                </span>
              )}

              {product.prescriptionRequired && (
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white shadow">
                  <i className="bx bx-plus-medical"></i>
                  Rx
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    goToImage((activeImage - 1 + images.length) % images.length)
                  }
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-2xl text-primary transition hover:bg-primary/10"
                >
                  <i className="bx bx-chevron-left"></i>
                </button>

                <div
                  ref={thumbsRef}
                  className="flex flex-1 gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {images.map((imageUrl, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => goToImage(index)}
                      aria-label={`Show image ${index + 1}`}
                      className={`size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white p-1 transition ${
                        index === activeImage
                          ? "border-primary"
                          : "border-border opacity-80 hover:opacity-100 dark:border-white/10"
                      }`}
                    >
                      <img
                        src={imageUrl}
                        alt=""
                        className="size-full object-contain"
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => goToImage((activeImage + 1) % images.length)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-2xl text-primary transition hover:bg-primary/10"
                >
                  <i className="bx bx-chevron-right"></i>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ================= RIGHT: INFORMATION ================= */}
        <div>
          <h1 className="text-2xl leading-tight font-bold sm:text-3xl">
            {product.name}
          </h1>

          {product.manufacturer && (
            <p className="mt-1.5 text-sm text-muted">
              By{" "}
              <span className="underline decoration-dotted underline-offset-4">
                {product.manufacturer}
              </span>
            </p>
          )}

          {product.category?.name && (
            <span className="mt-3 inline-block rounded-full bg-secondary/10 px-3 py-1 text-xs font-medium text-secondary">
              {product.category.name}
            </span>
          )}

          {/* PRICE  +  ADD TO CART / QUANTITY (same spot) */}
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-3xl font-bold">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              <div className="mt-2">
                {inStock ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                    <i className="bx bx-check-circle"></i>
                    {lowStock ? `Only ${product.stock} left` : "In stock"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-sm font-medium text-red-600 dark:text-red-400">
                    <i className="bx bx-x-circle"></i>
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0">
              {inCart ? (
                <div className="flex items-center gap-2">
                  <QuantitySelect
                    id="cart-quantity"
                    value={inCartQuantity}
                    max={product.stock}
                    disabled={cartBusy}
                    onChange={handleCartQuantity}
                  />

                  {cartBusy ? (
                    <span className="flex size-11 items-center justify-center text-primary">
                      <Spinner className="size-4" />
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRemoveFromCart}
                      aria-label="Remove from cart"
                      title="Remove from cart"
                      className="flex size-11 items-center justify-center rounded-lg text-xl text-muted transition hover:bg-red-500/10 hover:text-red-600"
                    >
                      <i className="bx bx-trash"></i>
                    </button>
                  )}
                </div>
              ) : (
                <AddToCartButton product={product} className="w-48" />
              )}
            </div>
          </div>

          {inCart && (
            <div className="mt-4 flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2.5 text-sm text-primary">
              <i className="bx bx-check-circle text-lg"></i>
              Added to your cart
              <Link
                to="/cart"
                className="ml-auto font-semibold underline underline-offset-2"
              >
                View Cart
              </Link>
            </div>
          )}

          {inCart && inCartQuantity >= Math.min(product.stock, MAX_CART_QUANTITY) && (
            <p className="mt-2 text-sm text-accent">
              Maximum {Math.min(product.stock, MAX_CART_QUANTITY)} per order
            </p>
          )}

          {cartError && <Alert className="mt-3">{cartError}</Alert>}

          {!isAuthenticated && inStock && (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
              <i className="bx bx-info-circle"></i>
              Please login before adding medicines to your cart.
            </p>
          )}

          {/* PRESCRIPTION NOTE */}
          {product.prescriptionRequired && (
            <div className="mt-4 flex items-center gap-2 rounded-full bg-accent/15 px-4 py-2.5 text-sm text-accent">
              <i className="bx bx-info-circle text-lg"></i>
              This medicine requires a valid prescription.
            </div>
          )}

          {/* TRUST STRIP */}
          <div className="mt-8 grid gap-4 rounded-lg bg-primary/5 p-5 sm:grid-cols-3 sm:gap-0 dark:bg-primary/10">
            {trustPoints.map((point, index) => (
              <div
                key={point.text}
                className={`flex items-center gap-3 sm:px-4 ${
                  index > 0
                    ? "sm:border-l sm:border-border dark:sm:border-white/10"
                    : ""
                }`}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-2xl text-primary shadow-sm dark:bg-dark-surface">
                  <i className={`bx ${point.icon}`}></i>
                </span>
                <span className="text-sm font-medium text-muted">
                  {point.text}
                </span>
              </div>
            ))}
          </div>

          {/* ABOUT */}
          {product.description && (
            <section className="card mt-6 p-5">
              <h2 className="flex items-center gap-3 text-lg font-semibold">
                <span className="flex size-9 items-center justify-center rounded-full bg-secondary/10 text-xl text-secondary">
                  <i className="bx bx-capsule"></i>
                </span>
                About this medicine
              </h2>

              <p className="mt-3 leading-relaxed text-muted">
                {product.description}
              </p>
            </section>
          )}

          {/* DETAILS */}
          <section className="card mt-6 p-5">
            <h2 className="flex items-center gap-3 text-lg font-semibold">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xl text-primary">
                <i className="bx bx-list-ul"></i>
              </span>
              Product details
            </h2>

            <dl className="mt-3 divide-y divide-border dark:divide-white/10">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
