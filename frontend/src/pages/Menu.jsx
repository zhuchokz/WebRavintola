import {useState, useEffect} from 'react';
import {Link} from 'react-router-dom';
import {useLanguage} from '../context/useLanguage.js';
import useCart from '../context/useCart.js';
import MenuSectionSwitch from '../components/MenuSectionSwitch.jsx';
import {DietLegend, DietTags} from '../components/DietTags.jsx';
import {apiUrl} from '../utils/api.js';
import './Menu.css';

const Menu = () => {
  const {lang, t} = useLanguage();
  const {addToCart} = useCart();

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [quantities, setQuantities] = useState({});
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMenu() {
      try {
        const res = await fetch(apiUrl('/api/menu'), {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to load menu');

        const data = await res.json();

        const foodItems = data.filter(
          (item) => item.category !== 'drinks' && item.is_available !== 0
        );

        setDishes(foodItems);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMenu();
    return () => controller.abort();
  }, []);

  const categories = [
    {id: 'all', label: t.catAll || 'All'},
    {id: 'nigiri', label: t.catNigiri || 'Nigiri'},
    {id: 'maki', label: t.catMaki || 'Maki'},
    {id: 'rolls', label: t.catRolls || 'Rolls'},
    {id: 'sets', label: t.catSets || 'Sets'},
  ];

  const filteredSushi =
    activeCategory === 'all'
      ? dishes
      : dishes.filter((item) => item.category === activeCategory);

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

    setQuantities((prev) => ({...prev, [item.id]: 1}));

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

        <h1 className="menu-title">{t.menu}</h1>

        <div className="menu-category-filters">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`menu-filter-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {loading && <p>{t.loading || 'Loading...'}</p>}
        {error && <p>{error}</p>}

        {!loading && !error && (
          <div className="menu-grid">
            {filteredSushi.map((item, index) => {
              const title =
                lang === 'FI' && item.name_fi ? item.name_fi : item.name;
              const isAdded = addedId === item.id;
              const qty = getQty(item.id);

              return (
                <Link
                  key={item.id}
                  to={`/menu/${item.id}`}
                  state={{item}}
                  className="menu-card"
                >
                  <div className="menu-image-placeholder">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={title}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        fetchPriority={index === 0 ? 'high' : 'auto'}
                      />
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

export default Menu;
