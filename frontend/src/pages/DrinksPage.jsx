import {useState, useEffect} from 'react';
import {Link} from 'react-router-dom';
import {useLanguage} from '../context/useLanguage.js';
import MenuSectionSwitch from '../components/MenuSectionSwitch.jsx';
import {DietLegend, DietTags} from '../components/DietTags.jsx';
import {apiUrl} from '../utils/api.js';
import './Menu.css';

const DrinksPage = () => {
  const {lang, t} = useLanguage();

  // Live drinks fetched from MariaDB, plus loading/error UI states
  const [drinks, setDrinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Controller cancels the fetch if the user navigates away before it finishes
    const controller = new AbortController();

    async function loadDrinks() {
      try {
        const res = await fetch(apiUrl('/api/menu'), {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to load drinks');

        const data = await res.json();

        // Keep only available items in the 'drinks' category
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

    // Cleanup function runs when DrinksPage unmounts
    return () => controller.abort();
  }, []);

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

              return (
                <Link
                  key={item.id}
                  to={`/menu/${item.id}`}
                  // Pass the full database object (including image_url) to SushiDetails
                  state={{item}}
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

                  {/* Number() ensures .toFixed(2) works even if DB returns price as a string */}
                  <span className="menu-item-price">
                    {Number(item.price).toFixed(2)} €
                  </span>

                  <DietTags item={item} />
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
