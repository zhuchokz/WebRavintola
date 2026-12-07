import { useState, useEffect } from "react";
import { apiFetch } from "../utils/api.js";

const CartCheckoutForm = ({
  cartItems,
  user,
  t,
  clearCart,
  onOrderSuccess,
}) => {
  const [customerInfo, setCustomerInfo] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    comment: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setCustomerInfo((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      phone: prev.phone || user.phone || "",
      address: prev.address || user.address || "",
    }));
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({ ...prev, [name]: value }));
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discount = subtotal >= 30 ? subtotal * 0.1 : 0;
  const totalSum = subtotal - discount;
  const vatAmount = totalSum - totalSum / 1.14;

  const handlePay = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !customerInfo.name.trim() ||
      !customerInfo.phone.trim() ||
      !customerInfo.address.trim()
    ) {
      setError(t.fillRequiredFields);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer_name: customerInfo.name.trim(),
        phone: customerInfo.phone.trim(),
        address: customerInfo.address.trim(),
        comment: customerInfo.comment.trim(),
        items: cartItems.map((item) => ({
          id: item.id,
          quantity: item.quantity,
        })),
      };

      const res = await apiFetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to place order");
      }

      onOrderSuccess(data.order);
      clearCart();
      setCustomerInfo((prev) => ({ ...prev, comment: "" }));
    } catch (err) {
      setError(err.message || "Could not submit order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="cart-sidebar" onSubmit={handlePay}>
      <div className="cart-details-box">
        <h2>{t.orderSummary}</h2>

        <div className="summary-row">
          <span>{t.subtotal}</span>
          <span>{subtotal.toFixed(2)} €</span>
        </div>

        <div className="summary-row discount-row">
          <span>{t.discount}</span>
          <span>-{discount.toFixed(2)} €</span>
        </div>

        <div className="summary-row">
          <span>{t.delivery}</span>
          <span>{t.free}</span>
        </div>

        <div className="summary-row tax-row">
          <span>{t.vatIncluded}</span>
          <span>{vatAmount.toFixed(2)} €</span>
        </div>

        <div className="summary-divider" />

        <div className="summary-row total-row">
          <span>{t.totalSum}</span>
          <strong>{totalSum.toFixed(2)} €</strong>
        </div>
      </div>

      <div className="cart-details-box">
        <h2>{t.deliveryDetails}</h2>

        {error && (
          <p style={{ color: "#e63946", margin: "0 0 8px" }}>{error}</p>
        )}

        <div className="delivery-field">
          <label htmlFor="name">{t.fullName} *</label>
          <input
            id="name"
            type="text"
            name="name"
            value={customerInfo.name}
            onChange={handleInputChange}
            placeholder={t.fullNamePlaceholder}
            required
          />
        </div>

        <div className="delivery-field">
          <label htmlFor="phone">{t.phone} *</label>
          <input
            id="phone"
            type="tel"
            name="phone"
            value={customerInfo.phone}
            onChange={handleInputChange}
            placeholder={t.phonePlaceholder}
            required
          />
        </div>

        <div className="delivery-field">
          <label htmlFor="address">{t.deliveryAddress} *</label>
          <input
            id="address"
            type="text"
            name="address"
            value={customerInfo.address}
            onChange={handleInputChange}
            placeholder={t.addressPlaceholder}
            required
          />
        </div>

        <div className="delivery-field">
          <label htmlFor="comment">{t.orderComment}</label>
          <textarea
            id="comment"
            name="comment"
            rows="2"
            value={customerInfo.comment}
            onChange={handleInputChange}
            placeholder={t.commentPlaceholder}
          />
        </div>
      </div>

      <button
        type="submit"
        className="cart-pay-btn"
        disabled={submitting}
      >
        {submitting ? "..." : t.payBtn}
      </button>
    </form>
  );
};

export default CartCheckoutForm;
