import { useState } from "react";
import { Link } from "react-router-dom";
import AddToCartButton from "../addToCartButton/AddToCartButton";

// Placeholder look (used when imageUrls is empty OR the image fails to load)
const PLACEHOLDERS = [
  {
    box: "bg-slate-100 text-slate-300 dark:bg-white/5 dark:text-white/20",
    icon: "bx-capsule",
  },
];

function ProductCard({ product }) {
  // Same source as before: first entry of imageUrls

const rawImage =
  product.imageUrl ||
  product.imageUrls?.[0] ||
  null;

const firstImage = rawImage
  ? rawImage.startsWith("http")
    ? rawImage
    : `http://localhost:8080${rawImage.startsWith("/") ? "" : "/"}${rawImage}`
  : null;


  // Remember which URL failed, so a broken link falls back to the placeholder
  const [failedUrl, setFailedUrl] = useState(null);

  const showImage = Boolean(firstImage) && failedUrl !== firstImage;

  const placeholder =
    PLACEHOLDERS[Math.abs(Number(product.id) || 0) % PLACEHOLDERS.length];

  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 10;

  return (
    <article
      className={`card group flex h-full flex-col overflow-hidden transition hover:border-primary/40 hover:shadow-md ${
        inStock ? "" : "opacity-80"
      }`}
    >
      {/* ---------- IMAGE ---------- */}
      <Link
        to={`/products/${product.id}`}
        aria-label={`View details of ${product.name}`}
        className="relative block aspect-[4/3] overflow-hidden bg-background dark:bg-dark-bg"
      >
        {showImage ? (
          <img
            src={firstImage}
            alt={product.name}
            loading="lazy"
            onError={() => setFailedUrl(firstImage)}
            className={`size-full object-contain p-4 transition duration-300 group-hover:scale-105 ${
              inStock ? "" : "grayscale"
            }`}
          />
        ) : (
          <span
            className={`flex size-full items-center justify-center text-6xl ${placeholder.box}`}
          >
            <i className={`bx ${placeholder.icon}`}></i>
          </span>
        )}

        {product.prescriptionRequired && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white shadow">
            <i className="bx bx-plus-medical"></i>
            Rx
          </span>
        )}
      </Link>

      {/* ---------- DETAILS ---------- */}
      <div className="flex flex-1 flex-col p-4">
        {product.category?.name && (
          <span className="mb-2 w-fit rounded-full bg-secondary/10 px-2.5 py-0.5 text-xs font-medium text-secondary">
            {product.category.name}
          </span>
        )}

        <h3 className="line-clamp-2 text-base leading-snug font-semibold">
          <Link
            to={`/products/${product.id}`}
            className="transition hover:text-primary"
          >
            {product.name}
          </Link>
        </h3>

        {product.manufacturer && (
          <span className="mt-1 text-xs text-muted">By {product.manufacturer}</span>
        )}

        {product.description && (
          <p className="mt-2 line-clamp-2 text-sm text-muted">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <span className="text-xl font-bold text-primary">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </span>

          {inStock ? (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                lowStock ? "text-accent" : "text-primary"
              }`}
            >
              <i className="bx bxs-circle text-[8px]"></i>
              {lowStock ? `Only ${product.stock} left` : "In Stock"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
              <i className="bx bxs-circle text-[8px]"></i>
              Out of Stock
            </span>
          )}
        </div>

        <div className="mt-3 flex items-start gap-2">
          <AddToCartButton product={product} className="flex-1" />

          <Link
            to={`/products/${product.id}`}
            aria-label={`View details of ${product.name}`}
            title="View details"
            className="btn btn-ghost px-3"
          >
            <i className="bx bx-show text-lg"></i>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
