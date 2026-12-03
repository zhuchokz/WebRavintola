import { createContext, useState, useContext, useEffect } from 'react';

const SpecialDealsContext = createContext();

const defaultDeals = {
    monday: { title: 'Monday Nigiri Madness', description: '-20% on all Salmon & Ebi Nigiri sets', discountPercent: 20 },
    tuesday: { title: 'Two-for-Tuesday Rolls', description: 'Buy 2 Philadelphia Rolls, get Green Tea free', discountPercent: 15 },
    wednesday: { title: 'Midweek Tokyo Set', description: 'Tokyo Set (16 pcs) for only 17.90 €', discountPercent: 18 },
    thursday: { title: 'Thursday Tuna Special', description: '-25% on all Spicy Tuna & Maguro dishes', discountPercent: 25 },
    friday: { title: 'Friday Party Box', description: 'SushiMania Family (32 pcs) with 15% off', discountPercent: 15 },
    saturday: { title: 'Weekend Family Feast', description: 'Free delivery + 10% off orders over 35 €', discountPercent: 10 },
    sunday: { title: 'Sunday Zen Combo', description: 'Any 8-pc roll + Ramune soda for 13.50 €', discountPercent: 15 },
};

export const SpecialDealsProvider = ({ children }) => {
    const [deals, setDeals] = useState(() => {
        const saved = localStorage.getItem('sushimania_daily_deals');
        return saved ? JSON.parse(saved) : defaultDeals;
    });

    useEffect(() => {
        localStorage.setItem('sushimania_daily_deals', JSON.stringify(deals));
    }, [deals]);

    const updateDeal = (dayKey, updatedDeal) => {
        setDeals((prev) => ({
            ...prev,
            [dayKey]: updatedDeal
        }));
    };

    const daysOrder = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const todayKey = daysOrder[new Date().getDay()];
    const todayDeal = deals[todayKey];

    return (
        <SpecialDealsContext.Provider value={{ deals, updateDeal, todayKey, todayDeal }}>
            {children}
        </SpecialDealsContext.Provider>
    );
};

export const useSpecialDeals = () => useContext(SpecialDealsContext);
