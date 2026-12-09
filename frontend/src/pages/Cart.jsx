import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage.js";
import useCart from "../context/useCart.js";
import useAuth from "../context/useAuth.js";
import CartCheckoutForm from "./CartCheckoutForm.jsx";
import "./Cart.css";

const Cart = () => {
    const { lang, t } = useLanguage();
    const isFi = lang === "FI";
    const { cartItems, updateQuantity, removeItem, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleOrderSuccess = (order) => {
        const orderedSnapshot = [...cartItems];
        clearCart();
        navigate("/order-success", {
            state: { order, items: orderedSnapshot },
        });
    };

    return (
        <div className="cart-container">
            <div className="cart-page">
                <h1 className="cart-title">{t.cartTitle}</h1>

                {cartItems.length > 0 ? (
                    <>
                        {!user && (
                            <div className="cart-guest-banner">
                                <p className="guest-banner-text">
                                    {isFi
                                        ? "Tilaa jäsenenä ja saat ilmaisen toimituksen (säästät 3,50 €)!"
                                        : "Log in or create an account to get free delivery (save 3.50 €)!"}
                                </p>
                                <div className="guest-banner-actions">
                                    <Link to="/login" className="guest-banner-login">
                                        {t.login || "Log In"}
                                    </Link>
                                    <Link to="/register" className="guest-banner-register">
                                        {t.register || "Sign Up"}
                                    </Link>
                                </div>
                            </div>
                        )}

                        <div className="cart-layout">
                            <div className="cart-list">
                                {cartItems.map((item) => {
                                    const displayName =
                                        isFi && item.name_fi ? item.name_fi : item.name;
                                    const displayDesc =
                                        isFi && item.description_fi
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
                                key={user?.id || "guest"}
                                cartItems={cartItems}
                                user={user}
                                t={t}
                                clearCart={clearCart}
                                onOrderSuccess={handleOrderSuccess}
                            />
                        </div>
                    </>
                ) : (
                    <div className="cart-empty">
                        <p>{t.emptyCart}</p>
                        <Link to="/menu" className="cart-empty-btn">
                            {t.startOrder || (isFi ? "Siirry ruokalistaan" : "Explore Menu")} →
                        </Link>
                    </div>)}
            </div>
        </div>
    );
};

export default Cart;
