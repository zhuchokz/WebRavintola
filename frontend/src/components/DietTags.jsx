import { useLanguage } from '../context/useLanguage.js';
import './DietTags.css';

export const DietLegend = () => {
    const { lang } = useLanguage();
    const isFi = lang === 'FI';

    return (
        <div className="diet-legend">
            <div className="diet-legend-item">
                <span className="diet-badge badge-l">L</span>
                <span>{isFi ? 'laktoositon' : 'lactose-free'}</span>
            </div>
            <div className="diet-legend-item">
                <span className="diet-badge badge-g">G</span>
                <span>{isFi ? 'gluteeniton' : 'gluten-free'}</span>
            </div>
            <div className="diet-legend-item">
                <span className="diet-badge badge-veg">Veg</span>
                <span>{isFi ? 'vegaaninen' : 'vegan'}</span>
            </div>
            <div className="diet-legend-item">
                <span className="diet-badge badge-spicy">🌶️</span>
                <span>{isFi ? 'tulinen' : 'spicy'}</span>
            </div>
        </div>
    );
};

export const DietTags = ({ item }) => {
    return (
        <div className="menu-diet-tags">
            {item.lactose_free === 1 && <span className="diet-badge badge-l">L</span>}
            {item.gluten_free === 1 && <span className="diet-badge badge-g">G</span>}
            {item.vegan === 1 && <span className="diet-badge badge-veg">Veg</span>}
            {item.spicy === 1 && <span className="diet-badge badge-spicy">🌶️</span>}
        </div>
    );
};
