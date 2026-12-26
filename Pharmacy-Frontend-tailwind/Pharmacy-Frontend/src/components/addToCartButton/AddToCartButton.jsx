import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { CartContext } from "../../context/CartContext";
import { MAX_CART_QUANTITY } from "../../constants/cart";
import Spinner from "../ui/Spinner";

/**
 * Add to Cart button.
 * Uses the existing CartContext.addToCart(productId, quantity) - no API changes.
 * Guests are sent to /login, out-of-stock items are disabled.
 */
function AddToCartButton({ product, quantity = 1, size = "md", className = "" }) {
  const navigate = useNavigate();

  const { isAuthenticated } = useContext(AuthContext);
  const { cart, addToCart } = useContext(CartContext);

  const [status, setStatus] = useState("idle"); // idle | adding | added
  const [error, setError] = useState("");

  const resetTimer = useRef(null);
  const errorTimer = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(resetTimer.current);
      clearTimeout(errorTimer.current);
    };
  }, []);

  const inCartQuantity =
    cart.items.find((item) => item.product?.id === product.id)?.quantity ?? 0;

  const outOfStock = !(product.stock > 0);
  const maxReached =
    !outOfStock && inCartQuantity >= Math.min(product.stock, MAX_CART_QUANTITY);

  const handleClick = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setError("");
    setStatus("adding");

    try {
      await addToCart(product.id, quantity);

      setStatus("added");

      clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setStatus("idle"), 2000);
    } catch (err) {
      setStatus("idle");

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to add medicine to cart"
      );

      clearTimeout(errorTimer.current);
      errorTimer.current = setTimeout(() => setError(""), 4000);
    }
  };

  let content;

  if (outOfStock) {
    content = (
      <>
        <i className="bx bx-block"></i>
        Out of Stock
      </>
    );
  } else if (maxReached && status !== "added") {
    content = (
      <>
        <i className="bx bx-check-double"></i>
        Max quantity in cart
      </>
    );
  } else if (status === "adding") {
    content = (
      <>
        <Spinner className="size-4" />
        Adding...
      </>
    );
  } else if (status === "added") {
    content = (
      <>
        <i className="bx bx-check"></i>
        Added to cart
      </>
    );
  } else {
    content = (
      <>
        <i className="bx bx-cart-add text-lg"></i>
        Add to Cart
      </>
    );
  }

  const variant =
    status === "added"
      ? "bg-secondary text-white hover:bg-secondary"
      : "btn-primary";

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        disabled={outOfStock || (maxReached && status !== "added") || status === "adding"}
        className={`btn w-full ${size === "lg" ? "btn-lg" : ""} ${variant}`}
      >
        {content}
      </button>

      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default AddToCartButton;
