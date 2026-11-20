import { useState } from 'react';
import { useLanguage } from '../context/useLanguage.js';
import './Cart.css';

const Cart = () => {
    const { t } = useLanguage();

    // demo
    const [cartItems, setCartItems] = useState([
        { id: 1, name: 'Salmon Nigiri', description: 'Fresh salmon, sushi rice (2 pcs)', price: 4.5, quantity: 2, image_url: null },
        { id: 2, name: 'Philadelphia Roll', description: 'Salmon, cream cheese, cucumber (8 pcs)', price: 12.5, quantity: 1, image_url: null },
        { id: 3, name: 'Spicy Tuna Roll', description: 'Tuna, spicy mayo, spring onion (8 pcs)', price: 11.0, quantity: 1, image_url: null },
    ]);

    const [customerInfo, setCustomerInfo] = useState({
        name: '',
        phone: '',
        address: '',
        comment: ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCustomerInfo((prev) => ({ ...prev, [name]: value }));
    };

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

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = subtotal >= 30 ? subtotal * 0.10 : 0;
    const totalSum = subtotal - discount;
    const vatAmount = totalSum - (totalSum / 1.14);

    const handlePay = (e) => {
        e.preventDefault();
        if (!customerInfo.name.trim() || !customerInfo.phone.trim() || !customerInfo.address.trim()) {
            alert(t.fillRequiredFields);
            return;
        }
        alert(`Order paid: ${totalSum.toFixed(2)} €\nDelivery to: ${customerInfo.address}`);
    };

    return (
        <div className="cart-container">
            <div className="cart-page">
                <h1 className="cart-title">{t.cartTitle}</h1>

                {cartItems.length > 0 ? (
                    <div className="cart-layout">
                        {/* vasen puoli, lista tuotteita */}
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
                                            <button type="button" onClick={() => updateQuantity(item.id, -1)}>-</button>
                                            <span>{item.quantity}</span>
                                            <button type="button" onClick={() => updateQuantity(item.id, 1)}>+</button>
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
                                        type="button"
                                        className="cart-delete-btn"
                                        onClick={() => removeItem(item.id)}
                                    >
                                        {t.deleteBtn}
                                    </button>
                                </div>
                            ))}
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

                            <button type="submit" className="cart-pay-btn">
                                {t.payBtn}
                            </button>
                        </form>
                    </div>
                ) : (
                    <p className="cart-empty">{t.emptyCart}</p>
                )}
            </div>
        </div>
    );
};

export default Cart;
