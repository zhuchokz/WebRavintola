import {useState} from 'react';
import {apiFetch} from '../utils/api.js';

const ALLOWED_CITIES = ['Helsinki', 'Vantaa', 'Espoo', 'Kauniainen'];
import { useSpecialDeals } from '../context/useSpecialDeals.js';

const CartCheckoutForm = ({cartItems, user, t, clearCart, onOrderSuccess}) => {
  const { getCartDiscount } = useSpecialDeals();

  const [customerInfo, setCustomerInfo] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: ALLOWED_CITIES.includes(user?.city) ? user.city : 'Vantaa',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setCustomerInfo((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      phone: prev.phone || user.phone || '',
      address: prev.address || user.address || '',
      city:
        prev.city ||
        (ALLOWED_CITIES.includes(user.city) ? user.city : 'Vantaa'),
    }));
  }, [user]);

  const handleInputChange = (e) => {
    const {name, value} = e.target;
    setCustomerInfo((prev) => ({...prev, [name]: value}));
  };

  const deliveryFee = user ? 0 : 3.5;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const { amount: discount, label: discountLabel } = getCartDiscount(cartItems);
  const totalSum = Math.max(0, subtotal - discount + deliveryFee);
  const vatAmount = totalSum - totalSum / 1.14;

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !customerInfo.name.trim() ||
      !customerInfo.phone.trim() ||
      !customerInfo.address.trim() ||
      !ALLOWED_CITIES.includes(customerInfo.city)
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
        city: customerInfo.city,
        comment: customerInfo.comment.trim(),
        items: cartItems.map((item) => ({
          id: item.id,
          quantity: item.quantity,
        })),
      };

      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to place order');
      }

      const orderWithCity = {
        ...data.order,
        city: data.order?.city || customerInfo.city,
      };

      onOrderSuccess(orderWithCity);
      clearCart();
      setCustomerInfo((prev) => ({...prev, comment: ''}));
    } catch (err) {
      setError(err.message || 'Could not submit order');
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
          <span>
            {t.discount}
            {discountLabel ? ` (${discountLabel})` : ""}
          </span>
          <span>-{discount.toFixed(2)} €</span>
        </div>

        <div className="summary-row">
          <span>{t.delivery}</span>
          <span>
            {deliveryFee === 0 ? t.free : `${deliveryFee.toFixed(2)} €`}
          </span>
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

        {error && <p style={{color: '#e63946', margin: '0 0 8px'}}>{error}</p>}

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
          <div style={{display: 'flex', gap: '8px'}}>
            <input
              id="address"
              type="text"
              name="address"
              value={customerInfo.address}
              onChange={handleInputChange}
              placeholder={t.addressPlaceholder}
              required
              style={{flex: 1, minWidth: 0}}
            />
            <select
              id="city"
              name="city"
              aria-label="City"
              value={customerInfo.city}
              onChange={handleInputChange}
              required
              style={{width: '130px'}}
            >
              {ALLOWED_CITIES.map((cityName) => (
                <option key={cityName} value={cityName}>
                  {cityName}
                </option>
              ))}
            </select>
          </div>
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

      <button type="submit" className="cart-pay-btn" disabled={submitting}>
        {submitting ? '...' : t.payBtn}
      </button>
    </form>
  );
};

export default CartCheckoutForm;
