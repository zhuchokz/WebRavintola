import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage.js";
import MenuSectionSwitch from "../components/MenuSectionSwitch.jsx";
import { DietLegend, DietTags } from "../components/DietTags.jsx";
import "./Menu.css";

const Menu = () => {
  const { lang, t } = useLanguage();

  // Live menu items fetched from MariaDB, plus loading/error UI states
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    // Controller lets us cancel the in-flight request if the user leaves the page early
    const controller = new AbortController();

    async function loadMenu() {
      try {
        // Forwarded to Express (:5000) via Vite's dev proxy
        const res = await fetch("/api/menu", { signal: controller.signal });
        if (!res.ok) throw new Error("Failed to load menu");

        const data = await res.json();

        // Keep only available food items on this page (drinks live on DrinksPage)
        const foodItems = data.filter(
          (item) => item.category !== "drinks" && item.is_available !== 0,
        );

        setDishes(foodItems);
      } catch (err) {
        // Ignore AbortError because it means we intentionally canceled the fetch on unmount
        if (err.name === "AbortError") return;
        setError(err.message);
      } finally {
        // Only update loading state if the component is still mounted
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMenu();

    // React runs this cleanup function automatically when Menu unmounts
    return () => controller.abort();
  }, []);

  const categories = [
    { id: "all", label: t.catAll || "All" },
    { id: "nigiri", label: t.catNigiri || "Nigiri" },
    { id: "maki", label: t.catMaki || "Maki" },
    { id: "rolls", label: t.catRolls || "Rolls" },
    { id: "sets", label: t.catSets || "Sets" },
  ];

  const filteredSushi =
    activeCategory === "all"
      ? dishes
      : dishes.filter((item) => item.category === activeCategory);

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
              className={`menu-filter-btn ${activeCategory === cat.id ? "active" : ""}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {loading && <p>{t.loading || "Loading..."}</p>}
        {error && <p>{error}</p>}

        {!loading && !error && (
          <div className="menu-grid">
            {filteredSushi.map((item) => {
              const title =
                lang === "FI" && item.name_fi ? item.name_fi : item.name;

              return (
                <Link
                  key={item.id}
                  to={`/menu/${item.id}`}
                  // Pass the full database object (including image_url) to SushiDetails
                  state={{ item }}
                  className="menu-card"
                >
                  <div className="menu-image-placeholder">
                    {item.image_url ? (
                      <img src={item.image_url} alt={title} loading="lazy" />
                    ) : (
                      <span>{t.photo || "Photo"}</span>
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

export default Menu;
