import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage.js';
import { useSpecialDeals } from '../../context/SpecialDealsContext.jsx';

const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const SpecialDealsManager = () => {
    const { t } = useLanguage();
    const { deals, updateDeal, todayKey } = useSpecialDeals();

    const [selectedDay, setSelectedDay] = useState(todayKey);
    const [formData, setFormData] = useState(deals[todayKey]);
    const [savedNotice, setSavedNotice] = useState(false);

    const handleSelectDay = (day) => {
        setSelectedDay(day);
        setFormData(deals[day]);
        setSavedNotice(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        updateDeal(selectedDay, {
            ...formData,
            discountPercent: Number(formData.discountPercent) || 0
        });
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
    };

    return (
        <div className="admin-menu-layout">
            <form className="dash-card admin-form" onSubmit={handleSubmit}>
                <h2>
                    {t.days?.[selectedDay] || selectedDay}
                    {selectedDay === todayKey && <span className="admin-badge">{t.todaySpecialBadge}</span>}
                </h2>

                <div className="dash-field">
                    <label>{t.dealTitleLabel}</label>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                    />
                </div>

                <div className="dash-field">
                    <label>{t.dealDescLabel}</label>
                    <textarea
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                    />
                </div>

                <div className="dash-field">
                    <label>{t.dealDiscountLabel}</label>
                    <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.discountPercent}
                        onChange={(e) => setFormData({ ...formData, discountPercent: e.target.value })}
                        required
                    />
                </div>

                <button type="submit" className="dash-primary-btn">
                    {savedNotice ? t.dealSavedMsg : t.saveBtn}
                </button>
            </form>

            <div className="admin-list">
                {weekDays.map((day) => {
                    const deal = deals[day];
                    const isSelected = day === selectedDay;
                    return (
                        <div
                            key={day}
                            className={`dash-card admin-item-row ${isSelected ? 'selected-deal-card' : ''}`}
                            onClick={() => handleSelectDay(day)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="admin-item-info">
                                <strong>{t.days?.[day] || day}</strong>
                                {day === todayKey && <span className="admin-badge">{t.todaySpecialBadge}</span>}
                                <p><strong>{deal.title}</strong> — {deal.description}</p>
                            </div>
                            <div className="admin-item-controls">
                                <strong>-{deal.discountPercent}%</strong>
                                <button
                                    type="button"
                                    className="dash-secondary-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSelectDay(day);
                                    }}
                                >
                                    {t.editBtn}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SpecialDealsManager;
