import { Link } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import MenuSectionSwitch from '../components/MenuSectionSwitch.jsx';
import { DietLegend, DietTags } from '../components/DietTags.jsx';
import './Menu.css';

const mockDrinks = [
    { id: 26, name: 'Green tea', name_fi: 'Vihreä tee', description: 'Hot green tea', description_fi: 'Kuuma vihreä tee', category: 'drinks', price: 3.00, image_url: null, lactose_free: 1, gluten_free: 1, vegan: 1 },
    { id: 27, name: 'Green tea lemonade', name_fi: 'Vihreä tee -limunadi', description: 'Oishi green tea lemonade', description_fi: 'Oishi vihreä tee -limunadi', category: 'drinks', price: 4.00, image_url: null, lactose_free: 1, gluten_free: 1, vegan: 1 },
    { id: 28, name: 'Hot matcha', name_fi: 'Kuuma matcha', description: 'Hot matcha, whisked in water', description_fi: 'Kuuma matcha, veteen vatkattuna', category: 'drinks', price: 4.00, image_url: null, lactose_free: 1, gluten_free: 1, vegan: 1 },
    { id: 29, name: 'Matcha latte', name_fi: 'Matcha latte', description: 'Matcha with milk, hot or iced', description_fi: 'Matcha maidolla, kuumana tai jäisenä', category: 'drinks', price: 6.50, image_url: null, lactose_free: 0, gluten_free: 1, vegan: 0 },
    { id: 30, name: 'Coke', name_fi: 'Coca-Cola', description: 'Coca-Cola 0,33 l', description_fi: 'Coca-Cola 0,33 l', category: 'drinks', price: 3.00, image_url: null, lactose_free: 1, gluten_free: 1, vegan: 1 },
    { id: 31, name: 'Kombucha', name_fi: 'Kombucha', description: 'Kombucha', description_fi: 'Kombucha', category: 'drinks', price: 5.00, image_url: null, lactose_free: 1, gluten_free: 1, vegan: 1 },
    { id: 32, name: 'Milk 1 l', name_fi: 'Maito 1 l', description: 'Valio kevytmaito 1 l', description_fi: 'Valio kevytmaito 1 l', category: 'drinks', price: 3.50, image_url: null, lactose_free: 0, gluten_free: 1, vegan: 0 },
];

const DrinksPage = () => {
    const { lang, t } = useLanguage();

    return (
        <div className="menu-container">
            <div className="menu-wrapper">
                    <MenuSectionSwitch />
                    <DietLegend />

                <h1 className="menu-title">{t.drinks || 'Drinks'}</h1>

                <div className="menu-grid">
                    {mockDrinks.map((item) => {
                        const title = lang === 'FI' && item.name_fi ? item.name_fi : item.name;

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

                                <span className="menu-item-price">{item.price.toFixed(2)} €</span>

                                <DietTags item={item} />
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default DrinksPage;
