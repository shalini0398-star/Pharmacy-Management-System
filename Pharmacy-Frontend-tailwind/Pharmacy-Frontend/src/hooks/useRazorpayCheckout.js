import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext.jsx";
import { CartContext } from "../context/CartContext.jsx";
import {
  createCheckout,
  placeCodOrder,
  verifyPayment,
} from "../service/CheckoutService.jsx";

/**
 * Checkout flows shared by the Cart page and the Checkout page:
 *  - startCheckout : online payment through Razorpay
 *  - startCodOrder : Cash on Delivery
 */
function useRazorpayCheckout() {
  const navigate = useNavigate();

  const { user } = useContext(AuthContext);
  const { loadCart } = useContext(CartContext);

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const startCheckout = async () => {
    setPaymentError("");

    // Razorpay script must be loaded
    if (!window.Razorpay) {
      setPaymentError(
        "Payment service is not available. Please refresh the page."
      );
      return;
    }

    const token = localStorage.getItem("authToken");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setPaymentLoading(true);

      // 1. CREATE CHECKOUT ON BACKEND
      const checkoutResponse = await createCheckout(token);
      const checkout = checkoutResponse.data;

      // 2. RAZORPAY OPTIONS
      const options = {
        key: checkout.keyId,
        amount: checkout.amount,
        currency: checkout.currency,
        name: "MediCare",
        description: "Order Payment",
        order_id: checkout.razorpayOrderId,

        // Customer information
        prefill: {
          name: user?.username || "",
          email: user?.email || "",
        },

        // PAYMENT SUCCESS
        handler: async function (response) {
          try {
            const paymentData = {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            };

            // 3. VERIFY PAYMENT
            const verificationResponse = await verifyPayment(
              paymentData,
              token
            );

            const paidOrder = verificationResponse.data;

            // 4. REFRESH CART
            await loadCart();

            // 5. SUCCESS PAGE
            navigate(`/order-success/${paidOrder.id}`);
          } catch (error) {
            setPaymentError(
              error.response?.data?.message || "Payment verification failed"
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        // User closes Razorpay popup
        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
          },
        },
      };

      // OPEN RAZORPAY
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      setPaymentError(
        error.response?.data?.message || "Unable to start checkout"
      );
      setPaymentLoading(false);
    }
  };

  // CASH ON DELIVERY: order is placed directly, no payment popup
  const startCodOrder = async () => {
    setPaymentError("");

    const token = localStorage.getItem("authToken");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setPaymentLoading(true);

      const response = await placeCodOrder(token);

      // refresh cart (backend empties it after the order is placed)
      await loadCart();

      navigate(`/order-success/${response.data.id}`);
    } catch (error) {
      setPaymentError(
        error.response?.data?.message || "Unable to place order"
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  return { startCheckout, startCodOrder, paymentLoading, paymentError };
}

export default useRazorpayCheckout;
