import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import useCart from '../context/useCart.js';
import MenuSectionSwitch from '../components/MenuSectionSwitch.jsx';
import { DietLegend, DietTags } from '../components/DietTags.jsx';
import { apiUrl } from '../utils/api.js';
import './Menu.css';

const DrinksPage = () => {
  const { lang, t } = useLanguage();
  const { addToCart } = useCart();

  const [drinks, setDrinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDrinks() {
      try {
        const res = await fetch(apiUrl('/api/menu'), {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to load drinks');

        const data = await res.json();

        const drinkItems = data.filter(
          (item) => item.category === 'drinks' && item.is_available !== 0
        );

        setDrinks(drinkItems);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDrinks();
    return () => controller.abort();
  }, []);

  const getQty = (id) => quantities[id] || 1;

  const handleQtyChange = (e, id, delta) => {
    e.preventDefault();
    e.stopPropagation();
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta),
    }));
  };

  const handleQuickAdd = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    const qty = getQty(item.id);
    addToCart(item, qty, Number(item.price));

    setQuantities((prev) => ({ ...prev, [item.id]: 1 }));

    setAddedId(item.id);
    setTimeout(() => {
      setAddedId((prev) => (prev === item.id ? null : prev));
    }, 1000);
  };

  return (
    <div className="menu-container">
      <div className="menu-wrapper">
        <MenuSectionSwitch />
        <DietLegend />

        <h1 className="menu-title">{t.drinks || 'Drinks'}</h1>

        {loading && <p>{t.loading || 'Loading...'}</p>}
        {error && <p>{error}</p>}

        {!loading && !error && (
          <div className="menu-grid">
            {drinks.map((item) => {
              const title =
                lang === 'FI' && item.name_fi ? item.name_fi : item.name;
              const isAdded = addedId === item.id;
              const qty = getQty(item.id);

              return (
                <Link
                  key={item.id}
                  to={`/menu/${item.id}`}
                  state={{ item }}
                  className="menu-card"
                >
                  <div className="menu-image-placeholder">
                    {item.image_url ? (
                      <img src={item.image_url} alt={title} loading="lazy" />
                    ) : (
                      <span>{t.photo || 'Photo'}</span>
                    )}
                  </div>

                  <span className="menu-item-link">{title}</span>

                  <div className="menu-card-tags">
                    <DietTags item={item} />
                  </div>

                  <div className="menu-card-footer">
                    <span className="menu-item-price">
                      {Number(item.price).toFixed(2)} €
                    </span>

                    <div
                      className="menu-card-actions"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <div className="menu-qty-picker">
                        <button
                          type="button"
                          onClick={(e) => handleQtyChange(e, item.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          onClick={(e) => handleQtyChange(e, item.id, 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className={`menu-quick-add-btn ${isAdded ? 'added' : ''}`}
                        onClick={(e) => handleQuickAdd(e, item)}
                        title={t.addToCart || 'Add to Cart'}
                        aria-label={t.addToCart || 'Add to Cart'}
                      >
                        {isAdded ? (
                          <span className="quick-add-check">✓</span>
                        ) : (
                          <img
                            src="/cart.webp"
                            alt=""
                            className="quick-add-icon"
                          />
                        )}
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DrinksPage;
