import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import './Cart.css';

const Cart = () => {
    const { t } = useLanguage();

    //demo
    const [cartItems, setCartItems] = useState([
        { id: 1, name: 'Salmon Nigiri', description: 'Fresh salmon, sushi rice (2 pcs)', price: 4.5, quantity: 2, image_url: null },
        { id: 2, name: 'Philadelphia Roll', description: 'Salmon, cream cheese, cucumber (8 pcs)', price: 12.5, quantity: 1, image_url: null },
        { id: 3, name: 'Spicy Tuna Roll', description: 'Tuna, spicy mayo, spring onion (8 pcs)', price: 11.0, quantity: 1, image_url: null },
    ]);

    const updateQuantity = (id, delta) => {
        setCartItems((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, quantity: Math.max(1, item.quantity + delta) }
                    : item
            )
        );
    };

    const removeItem = (id) => {
        setCartItems((prev) => prev.filter((item) => item.id !== id));
    };

    const totalSum = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handlePay = () => {
        alert(`Order paid: ${totalSum.toFixed(2)} €`);
    };

    return (
        <div className="cart-container">
            <div className="cart-page">
                <h1 className="cart-title">{t.cartTitle}</h1>

                {cartItems.length > 0 ? (
                    <>
                        <div className="cart-list">
                            {cartItems.map((item) => (
                                <div key={item.id} className="cart-item-card">
                                    <div className="cart-item-image">
                                        {item.image_url ? (
                                            <img src={item.image_url} alt={item.name} />
                                        ) : (
                                            <span>{t.photo}</span>
                                        )}
                                    </div>

                                    <div className="cart-item-quantity">
                                        <span className="cart-label">{t.howMany}</span>
                                        <div className="quantity-controls">
                                            <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                                        </div>
                                    </div>

                                    <div className="cart-item-desc">
                                        <strong>{item.name}</strong>
                                        <p>{item.description}</p>
                                    </div>

                                    <div className="cart-item-cost">
                                        <span className="cart-label">{t.totalCost}</span>
                                        <strong>{(item.price * item.quantity).toFixed(2)} €</strong>
                                    </div>

                                    <button
                                        className="cart-delete-btn"
                                        onClick={() => removeItem(item.id)}
                                    >
                                        {t.deleteBtn}
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <p className="cart-total-sum">
                                {t.totalSum} <strong>{totalSum.toFixed(2)} €</strong>
                            </p>
                            <button className="cart-pay-btn" onClick={handlePay}>
                                {t.payBtn}
                            </button>
                        </div>
                    </>
                ) : (
                    <p className="cart-empty">{t.emptyCart}</p>
                )}
            </div>
        </div>
    );
};

export default Cart;
