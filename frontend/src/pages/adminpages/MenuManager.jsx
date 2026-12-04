import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage.js';

const MenuManager = () => {
    const { t } = useLanguage();

    const [dishes, setDishes] = useState([
        { id: 1, category: 'nigiri', name: 'Salmon Nigiri', description: 'Fresh salmon, sushi rice (2 pcs)', price: 4.5 },
        { id: 2, category: 'rolls', name: 'Philadelphia Roll', description: 'Salmon, cream cheese, cucumber (8 pcs)', price: 12.5 },
        { id: 3, category: 'drinks', name: 'Ramune Original', description: 'Classic Japanese soda (200 ml)', price: 4.2 },
    ]);

    const [formData, setFormData] = useState({
        id: null,
        name: '',
        category: 'nigiri',
        price: '',
        description: ''
    });

    const handleSaveDish = (e) => {
        e.preventDefault();
        const numericPrice = parseFloat(formData.price);
        if (!formData.name.trim() || isNaN(numericPrice)) return;

        if (formData.id) {
            setDishes((prev) =>
                prev.map((d) => (d.id === formData.id ? { ...formData, price: numericPrice } : d))
            );
        } else {
            setDishes((prev) => [
                ...prev,
                { ...formData, id: Date.now(), price: numericPrice }
            ]);
        }
        setFormData({ id: null, name: '', category: 'nigiri', price: '', description: '' });
    };

    const handleEditClick = (dish) => {
        setFormData({
            id: dish.id,
            name: dish.name,
            category: dish.category,
            price: dish.price.toString(),
            description: dish.description
        });
    };

    const handleDeleteDish = (id) => {
        setDishes((prev) => prev.filter((d) => d.id !== id));
    };

    return (
        <div className="admin-menu-layout">
            <form className="dash-card admin-form" onSubmit={handleSaveDish}>
                <h2>{formData.id ? t.editBtn : t.addNewDish}</h2>

                <div className="dash-field">
                    <label>{t.dishName}</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </div>

                <div className="dash-field">
                    <label>{t.category}</label>
                    <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                        <option value="nigiri">{t.catNigiri}</option>
                        <option value="rolls">{t.catRolls}</option>
                        <option value="sets">{t.catSets}</option>
                        <option value="drinks">{t.catDrinks}</option>
                    </select>
                </div>

                <div className="dash-field">
                    <label>{t.price}</label>
                    <input
                        type="number"
                        step="0.1"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        required
                    />
                </div>

                <div className="dash-field">
                    <label>{t.description}</label>
                    <textarea
                        rows="2"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                    />
                </div>

                <div className="admin-form-actions">
                    <button type="submit" className="dash-primary-btn">
                        {t.saveBtn}
                    </button>
                    {formData.id && (
                        <button
                            type="button"
                            className="dash-secondary-btn"
                            onClick={() => setFormData({ id: null, name: '', category: 'nigiri', price: '', description: '' })}
                        >
                            {t.cancelBtn}
                        </button>
                    )}
                </div>
            </form>

            {/* Список текущих блюд */}
            <div className="admin-list">
                {dishes.map((dish) => (
                    <div key={dish.id} className="dash-card admin-item-row">
                        <div className="admin-item-info">
                            <strong>{dish.name}</strong>
                            <span className="admin-badge">{dish.category}</span>
                            <p>{dish.description}</p>
                        </div>
                        <div className="admin-item-controls">
                            <strong>{dish.price.toFixed(2)} €</strong>
                            <button className="dash-secondary-btn" onClick={() => handleEditClick(dish)}>
                                {t.editBtn}
                            </button>
                            <button className="dash-danger-btn" onClick={() => handleDeleteDish(dish.id)}>
                                {t.deleteBtn}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MenuManager;
