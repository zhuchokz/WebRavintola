import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import useAuth from '../context/useAuth.js';
import useCart from '../context/useCart.js';
import { useSpecialDeals } from '../context/useSpecialDeals.js';
import './Header.css';

const Header = () => {
  const { lang, setLang, t } = useLanguage();
  const isFi = lang === 'FI';
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { cartItems = [], totalCount } = useCart();
  const { getCartDiscount } = useSpecialDeals();

  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isAdmin = user?.role === 'admin';
  const canAccessModerator = isAdmin || user?.role === 'moderator';

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const { amount: discount, label: discountLabel } = getCartDiscount(cartItems);
  const deliveryFee = user ? 0 : 3.5;
  const totalSum = Math.max(0, subtotal - discount + deliveryFee);

  const isOnCartPage = location.pathname === '/cart';

  return (
    <header className="main-header">
      <div className="header-logo">
        <Link to="/">SushiMania</Link>
      </div>
      <div className="header-actions">
        <div className="lang-switch">
          <button
            className={`lang-btn ${lang === 'EN' ? 'active-lang' : ''}`}
            onClick={() => setLang('EN')}
          >
            <img src="/enFlag.png" alt="EN" className="icon-flag" />
          </button>
          <span>/</span>
          <button
            className={`lang-btn ${lang === 'FI' ? 'active-lang' : ''}`}
            onClick={() => setLang('FI')}
          >
            <img src="/fiFlag.png" alt="FI" className="icon-flag" />
          </button>
        </div>

        <nav className="header-nav">
          <Link to="/menu">{t.menu}</Link>

          {isAdmin && (
            <Link to="/admin" className="panel-link">
              {t.adminPanel || 'Admin Panel'}
            </Link>
          )}
          {canAccessModerator && (
            <Link to="/moderator" className="panel-link">
              {t.modPanel || 'Moderator'}
            </Link>
          )}
        </nav>

        <div
          className={`header-cart ${isCartOpen && !isOnCartPage ? 'open' : ''}`}
          onMouseEnter={() => !isOnCartPage && setIsCartOpen(true)}
          onMouseLeave={() => setIsCartOpen(false)}
        >
          <Link
            to="/cart"
            className="cart-link"
            onClick={() => setIsCartOpen(false)}
          >
            <span>
              {t.cart}
              {totalCount > 0 ? ` (${totalCount})` : ''}
            </span>
            <img src="/cart.png" alt="Cart" className="icon" />
          </Link>

          {!isOnCartPage && (
            <div className="cart-dropdown">
              <div className="cart-dropdown-card">
                {cartItems.length > 0 ? (
                  <>
                    <div className="cart-dropdown-header">
                      <span>
                        {isFi ? 'Ostoskorin sisältö' : 'Your Cart'}
                      </span>
                      <span className="cart-dropdown-count">
                        {totalCount} {isFi ? 'kpl' : 'pcs'}
                      </span>
                    </div>

                    <div className="cart-dropdown-items">
                      {cartItems.map((item) => {
                        const name =
                          isFi && item.name_fi
                            ? item.name_fi
                            : item.name;
                        return (
                          <div
                            key={item.id}
                            className="cart-dropdown-item"
                          >
                            <div className="dropdown-item-thumb">
                              {item.image_url ? (
                                <img
                                  src={item.image_url}
                                  alt={name}
                                />
                              ) : (
                                <span>🍣</span>
                              )}
                            </div>
                            <div className="dropdown-item-info">
                              <span className="dropdown-item-name">
                                {name}
                              </span>
                              <span className="dropdown-item-meta">
                                {item.quantity} ×{' '}
                                {Number(item.price).toFixed(2)} €
                              </span>
                            </div>
                            <span className="dropdown-item-total">
                              {(
                                Number(item.price) *
                                item.quantity
                              ).toFixed(2)}{' '}
                              €
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="cart-dropdown-footer">
                      <div className="cart-dropdown-row">
                        <span>{t.subtotal || 'Subtotal'}</span>
                        <span>{subtotal.toFixed(2)} €</span>
                      </div>

                      {discount > 0 && (
                        <div className="cart-dropdown-row discount">
                          <span>
                            {t.discount || 'Discount'}
                            {discountLabel ? ` (${discountLabel})` : ''}
                          </span>
                          <span>-{discount.toFixed(2)} €</span>
                        </div>
                      )}

                      <div className="cart-dropdown-row">
                        <span>{t.delivery || 'Delivery'}</span>
                        <span>
                          {deliveryFee === 0
                            ? (t.free || 'Free')
                            : `${deliveryFee.toFixed(2)} €`}
                        </span>
                      </div>

                      <div className="cart-dropdown-divider" />

                      <div className="cart-dropdown-sum">
                        <span>{t.totalSum || 'Total'}</span>
                        <strong>{totalSum.toFixed(2)} €</strong>
                      </div>

                      <Link
                        to="/cart"
                        className="cart-dropdown-checkout-btn"
                        onClick={() => setIsCartOpen(false)}
                      >
                        {isFi
                          ? 'Siirry kassalle →'
                          : 'Go to Cart & Pay →'}

                      </Link>
                    </div>
                  </>
                ) : (
                  <p className="cart-dropdown-empty">
                    {t.emptyCart ||
                      (isFi
                        ? 'Ostoskorisi on tyhjä'
                        : 'Your cart is empty')}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

            <div className="auth-section">
          {user ? (
            <div className="logged-in">
              <Link to="/profile" className="profile-link">
                <span>{t.profile}</span>
                <img src="/profile.png" alt="Profile" className="icon" />
              </Link>
              <button className="logout-btn" onClick={handleLogout}>
                {t.logout}
              </button>
            </div>
          ) : (
            <div className="logged-out">
              <Link to="/login" className="login-btn">
                {t.login}
              </Link>
              <Link to="/register" className="register-btn">
                {t.register}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;