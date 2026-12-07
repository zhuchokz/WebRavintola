import { useEffect, useState } from "react";
import { useLanguage } from "../context/useLanguage.js";
import useCart from "../context/useCart.js";
import useAuth from "../context/useAuth.js";
import { apiFetch } from "../utils/api.js";
import "./Cart.css";

const Cart = () => {
  const { lang, t } = useLanguage();
  const { cartItems, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();

  const [customerInfo, setCustomerInfo] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    comment: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  // Pre-fill delivery details if user logs in or profile data loads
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
    0,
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

      setPlacedOrder(data.order);
      clearCart();
      setCustomerInfo((prev) => ({ ...prev, comment: "" }));
    } catch (err) {
      setError(err.message || "Could not submit order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cart-container">
      <div className="cart-page">
        <h1 className="cart-title">{t.cartTitle}</h1>

        {placedOrder && (
          <div
            className="cart-details-box"
            style={{ maxWidth: "600px", textAlign: "center" }}
          >
            <h2>
              {lang === "FI"
                ? `Kiitos tilauksesta! Tilaus #${placedOrder.id}`
                : `Thank you! Order #${placedOrder.id} placed`}
            </h2>
            <p>
              {lang === "FI"
                ? `Loppusumma: ${Number(placedOrder.total).toFixed(2)} € — Toimitusosoite: ${placedOrder.address}`
                : `Total: ${Number(placedOrder.total).toFixed(2)} € — Delivery to: ${placedOrder.address}`}
            </p>
          </div>
        )}

        {cartItems.length > 0 ? (
          <div className="cart-layout">
            {/* vasen puoli, lista tuotteita */}
            <div className="cart-list">
              {cartItems.map((item) => {
                const displayName =
                  lang === "FI" && item.name_fi ? item.name_fi : item.name;
                const displayDesc =
                  lang === "FI" && item.description_fi
                    ? item.description_fi
                    : item.description;

                return (
                  <div key={item.id} className="cart-item-card">
                    <div className="cart-item-image">
                      {item.image_url ? (
                        <img src={item.image_url} alt={displayName} />
                      ) : (
                        <span>{t.photo}</span>
                      )}
                    </div>

                    <div className="cart-item-quantity">
                      <span className="cart-label">{t.howMany}</span>
                      <div className="quantity-controls">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-desc">
                      <strong>{displayName}</strong>
                      <p>{displayDesc}</p>
                    </div>

                    <div className="cart-item-cost">
                      <span className="cart-label">{t.totalCost}</span>
                      <strong>
                        {(item.price * item.quantity).toFixed(2)} €
                      </strong>
                    </div>

                    <button
                      type="button"
                      className="cart-delete-btn"
                      onClick={() => removeItem(item.id)}
                    >
                      {t.deleteBtn}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* oikea puoli / summa */}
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

              {/* toimitus tiedot*/}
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
          </div>
        ) : (
          !placedOrder && <p className="cart-empty">{t.emptyCart}</p>
        )}
      </div>
    </div>
  );
};

export default Cart;
