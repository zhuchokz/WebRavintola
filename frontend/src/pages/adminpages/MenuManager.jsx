import { useEffect, useState } from "react";
import { useLanguage } from "../../context/useLanguage.js";
import { apiFetch } from "../../utils/api.js";

const EMPTY_FORM = {
  id: null,
  name: "",
  name_fi: "",
  category: "nigiri",
  price: "",
  description: "",
  description_fi: "",
  image_url: "",
  lactose_free: false,
  gluten_free: false,
  vegan: false,
  spicy: false,
  is_available: true,
};

const MenuManager = () => {
  const { lang, t } = useLanguage();

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);

  // 1. Load all dishes (including unavailable ones) from MariaDB
  useEffect(() => {
    const controller = new AbortController();

    async function loadDishes() {
      try {
        setLoading(true);
        setError("");
        const res = await apiFetch("/api/menu?all=true", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load menu items");
        const data = await res.json();
        setDishes(data);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Error loading menu");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDishes();
    return () => controller.abort();
  }, []);

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setImageFile(null);
  };

  // 2. Create (POST) or Update (PUT) a dish via multipart/form-data
  const handleSaveDish = async (e) => {
    e.preventDefault();
    const numericPrice = parseFloat(formData.price);
    if (!formData.name.trim() || isNaN(numericPrice) || numericPrice < 0)
      return;

    setSaving(true);
    setError("");

    try {
      const payload = new FormData();
      payload.append("name", formData.name.trim());
      payload.append("name_fi", formData.name_fi.trim());
      payload.append("category", formData.category);
      payload.append("price", numericPrice.toString());
      payload.append("description", formData.description.trim());
      payload.append("description_fi", formData.description_fi.trim());

      // Empty string "" is falsy in JS so menu-model.js converts it cleanly to 0
      payload.append("lactose_free", formData.lactose_free ? "1" : "");
      payload.append("gluten_free", formData.gluten_free ? "1" : "");
      payload.append("vegan", formData.vegan ? "1" : "");
      payload.append("spicy", formData.spicy ? "1" : "");
      payload.append("is_available", formData.is_available ? "1" : "");

      if (imageFile) {
        payload.append("image", imageFile);
      } else if (formData.image_url.trim()) {
        payload.append("image_url", formData.image_url.trim());
      }

      const isEditing = Boolean(formData.id);
      const url = isEditing ? `/api/menu/${formData.id}` : "/api/menu";
      const method = isEditing ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        body: payload,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Save failed (admin login required)",
        );
      }

      if (isEditing) {
        setDishes((prev) =>
          prev.map((d) => (d.id === formData.id ? data.item : d)),
        );
      } else {
        setDishes((prev) => [...prev, data.item]);
      }

      resetForm();
    } catch (err) {
      setError(err.message || "Could not save item");
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (dish) => {
    setError("");
    setImageFile(null);
    setFormData({
      id: dish.id,
      name: dish.name || "",
      name_fi: dish.name_fi || "",
      category: dish.category || "nigiri",
      price: dish.price !== undefined ? String(dish.price) : "",
      description: dish.description || "",
      description_fi: dish.description_fi || "",
      image_url: dish.image_url || "",
      lactose_free: Boolean(dish.lactose_free),
      gluten_free: Boolean(dish.gluten_free),
      vegan: Boolean(dish.vegan),
      spicy: Boolean(dish.spicy),
      is_available:
        dish.is_available === undefined ? true : Boolean(dish.is_available),
    });
  };

  // 3. Delete (DELETE) a dish from MariaDB
  const handleDeleteDish = async (id) => {
    setError("");
    try {
      const res = await apiFetch(`/api/menu/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || "Delete failed");
      }
      setDishes((prev) => prev.filter((d) => d.id !== id));
      if (formData.id === id) resetForm();
    } catch (err) {
      setError(err.message || "Could not delete item");
    }
  };

  return (
    <div className="admin-menu-layout">
      <form className="dash-card admin-form" onSubmit={handleSaveDish}>
        <h2>{formData.id ? t.editBtn : t.addNewDish}</h2>

        {error && <p style={{ color: "#9e2a22", margin: 0 }}>{error}</p>}

        <div className="dash-field">
          <label htmlFor="dish-name-en">{t.dishName} (EN)</label>
          <input
            id="dish-name-en"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div className="dash-field">
          <label htmlFor="dish-name-fi">{t.dishName} (FI)</label>
          <input
            id="dish-name-fi"
            type="text"
            value={formData.name_fi}
            onChange={(e) =>
              setFormData({ ...formData, name_fi: e.target.value })
            }
          />
        </div>

        <div className="dash-field">
          <label htmlFor="dish-category">{t.category}</label>
          <select
            id="dish-category"
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
          >
            <option value="nigiri">{t.catNigiri || "Nigiri"}</option>
            <option value="maki">{t.catMaki || "Maki"}</option>
            <option value="rolls">{t.catRolls || "Rolls"}</option>
            <option value="sets">{t.catSets || "Sets"}</option>
            <option value="drinks">{t.catDrinks || "Drinks"}</option>
          </select>
        </div>

        <div className="dash-field">
          <label htmlFor="dish-price">{t.price}</label>
          <input
            id="dish-price"
            type="number"
            step="0.1"
            min="0"
            value={formData.price}
            onChange={(e) =>
              setFormData({ ...formData, price: e.target.value })
            }
            required
          />
        </div>

        <div className="dash-field">
          <label htmlFor="dish-description-en">{t.description} (EN)</label>
          <textarea
            id="dish-description-en"
            rows="2"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
        </div>

        <div className="dash-field">
          <label htmlFor="dish-description-fi">{t.description} (FI)</label>
          <textarea
            id="dish-description-fi"
            rows="2"
            value={formData.description_fi}
            onChange={(e) =>
              setFormData({ ...formData, description_fi: e.target.value })
            }
          />
        </div>

        <div className="dash-field">
          <label htmlFor="dish-image-file">{t.photo || "Photo"} (upload)</label>
          <input
            id="dish-image-file"
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
        </div>

        <div className="dash-field">
          <label htmlFor="dish-image-url">{t.imageUrl || "Image URL (optional)"}</label>
          <input
            id="dish-image-url"
            type="text"
            placeholder="/img/..."
            value={formData.image_url}
            onChange={(e) =>
              setFormData({ ...formData, image_url: e.target.value })
            }
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
          <label>
            <input
              type="checkbox"
              checked={formData.lactose_free}
              onChange={(e) =>
                setFormData({ ...formData, lactose_free: e.target.checked })
              }
            />{" "}
            L
          </label>
          <label>
            <input
              type="checkbox"
              checked={formData.gluten_free}
              onChange={(e) =>
                setFormData({ ...formData, gluten_free: e.target.checked })
              }
            />{" "}
            G
          </label>
          <label>
            <input
              type="checkbox"
              checked={formData.vegan}
              onChange={(e) =>
                setFormData({ ...formData, vegan: e.target.checked })
              }
            />{" "}
            V
          </label>
          <label>
            <input
              type="checkbox"
              checked={formData.spicy}
              onChange={(e) =>
                setFormData({ ...formData, spicy: e.target.checked })
              }
            />{" "}
            Spicy
          </label>
          <label>
            <input
              type="checkbox"
              checked={formData.is_available}
              onChange={(e) =>
                setFormData({ ...formData, is_available: e.target.checked })
              }
            />{" "}
            Available
          </label>
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="dash-primary-btn" disabled={saving}>
            {saving ? "..." : t.saveBtn}
          </button>
          {formData.id && (
            <button
              type="button"
              className="dash-secondary-btn"
              onClick={resetForm}
            >
              {t.cancelBtn}
            </button>
          )}
        </div>
      </form>

      <div className="admin-list" aria-busy={loading}>
        {loading && (
          <>
            <p className="admin-list-loading" role="status">Loading menu...</p>
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="dash-card admin-item-row admin-skeleton-card"
                aria-hidden="true"
              />
            ))}
          </>
        )}
        {!loading &&
          dishes.map((dish) => {
            const displayName =
              lang === "FI" && dish.name_fi ? dish.name_fi : dish.name;
            const displayDesc =
              lang === "FI" && dish.description_fi
                ? dish.description_fi
                : dish.description;

            return (
              <div key={dish.id} className="dash-card admin-item-row">
                <div className="admin-item-info">
                  <strong>{displayName}</strong>
                  <span className="admin-badge">{dish.category}</span>
                  {!dish.is_available && (
                    <span className="admin-badge">Hidden</span>
                  )}
                  <p>{displayDesc}</p>
                </div>
                <div className="admin-item-controls">
                  <strong>{Number(dish.price).toFixed(2)} €</strong>
                  <button
                    type="button"
                    className="dash-secondary-btn"
                    onClick={() => handleEditClick(dish)}
                  >
                    {t.editBtn}
                  </button>
                  <button
                    type="button"
                    className="dash-danger-btn"
                    onClick={() => handleDeleteDish(dish.id)}
                  >
                    {t.deleteBtn}
                  </button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default MenuManager;
