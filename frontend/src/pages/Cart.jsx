import { useState } from "react";
import { useLanguage } from "../context/useLanguage.js";
import useCart from "../context/useCart.js";
import useAuth from "../context/useAuth.js";
import CartCheckoutForm from "./CartCheckoutForm.jsx";
import "./Cart.css";
import { useNavigate } from "react-router-dom";

const Cart = () => {
    const { lang, t } = useLanguage();
    const { cartItems, updateQuantity, removeItem, clearCart } = useCart();
    const { user } = useAuth();
    const [placedOrder, setPlacedOrder] = useState(null);
    const navigate = useNavigate();

    return (
        <div className="cart-container">
            <div className="cart-page">
                <h1 className="cart-title">{t.cartTitle}</h1>

                {placedOrder && (
                    <div
                        className="cart-details-box"
                        style={{ maxWidth: "600px", textAlign: "center", margin: "0 auto 24px" }}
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

                        <CartCheckoutForm
                            cartItems={cartItems}
                            user={user}
                            t={t}
                            clearCart={clearCart}
                            onOrderSuccess={(order) => {
                                const orderedSnapshot = [...cartItems];
                                clearCart();
                                navigate("/order-success", {
                                    state: { order, items: orderedSnapshot },
                                });
                            }} />
                    </div>
                ) : (
                    !placedOrder && <p className="cart-empty">{t.emptyCart}</p>
                )}
            </div>
        </div>
    );
};

export default Cart;
