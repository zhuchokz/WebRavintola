import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import MenuSectionSwitch from '../components/MenuSectionSwitch.jsx';
import { DietLegend, DietTags } from '../components/DietTags.jsx';
import './Menu.css';

const mockSushi = [
    // Nigiri
    { id: 1, name: 'Salmon nigiri', name_fi: 'Lohi-nigiri', description: 'Salmon and roe on rice (2 pcs)', description_fi: 'Lohi ja mäti riisillä (2 kpl)', category: 'nigiri', price: 5.00, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 2, name: 'Grilled salmon nigiri', name_fi: 'Grillattu lohi-nigiri', description: 'Grilled salmon, mayonnaise, spring onion (2 pcs)', description_fi: 'Grillattu lohi, majoneesi, kevätsipuli (2 kpl)', category: 'nigiri', price: 5.50, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 3, name: 'Spicy grilled salmon nigiri', name_fi: 'Tulinen grillattu lohi-nigiri', description: 'Grilled salmon, sriracha, sesame seeds (2 pcs)', description_fi: 'Grillattu lohi, sriracha, seesaminsiemenet (2 kpl)', category: 'nigiri', price: 7.00, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 1, image_url: null },
    { id: 4, name: 'Salmon & avocado nigiri', name_fi: 'Lohi-avokado-nigiri', description: 'Salmon, avocado, teriyaki, sesame (2 pcs)', description_fi: 'Lohi, avokado, teriyaki, seesam (2 kpl)', category: 'nigiri', price: 6.00, lactose_free: 1, gluten_free: 0, vegan: 0, spicy: 0, image_url: null },
    { id: 5, name: 'Whitefish nigiri', name_fi: 'Siika-nigiri', description: 'Whitefish and roe on rice (2 pcs)', description_fi: 'Siika ja mäti riisillä (2 kpl)', category: 'nigiri', price: 6.70, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 6, name: 'Grilled whitefish nigiri', name_fi: 'Grillattu siika-nigiri', description: 'Grilled whitefish on rice (2 pcs)', description_fi: 'Grillattu siika riisillä (2 kpl)', category: 'nigiri', price: 7.00, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 7, name: 'Shrimp nigiri', name_fi: 'Katkarapu-nigiri', description: 'Shrimp, lime mayonnaise, mint (2 pcs)', description_fi: 'Katkarapu, limemajoneesi, minttu (2 kpl)', category: 'nigiri', price: 5.00, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 8, name: 'Avocado nigiri', name_fi: 'Avokado-nigiri', description: 'Avocado, teriyaki, sesame (2 pcs)', description_fi: 'Avokado, teriyaki, seesam (2 kpl)', category: 'nigiri', price: 5.00, lactose_free: 1, gluten_free: 0, vegan: 1, spicy: 0, image_url: null },
    { id: 9, name: 'Tamago nigiri', name_fi: 'Munakas-nigiri', description: 'Japanese omelette, mayonnaise, sesame (2 pcs)', description_fi: 'Japanilainen munakas, majoneesi, seesam (2 kpl)', category: 'nigiri', price: 5.00, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 10, name: 'Tofu nigiri', name_fi: 'Tofu-nigiri', description: 'Inari tofu and sesame (2 pcs)', description_fi: 'Inari-tofu ja seesam (2 kpl)', category: 'nigiri', price: 4.90, lactose_free: 1, gluten_free: 1, vegan: 1, spicy: 0, image_url: null },

    // Maki
    { id: 11, name: 'Salmon maki', name_fi: 'Lohimaki', description: 'Six rolls with salmon', description_fi: 'Kuusi rullaa lohella', category: 'maki', price: 6.00, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 12, name: 'Avocado maki', name_fi: 'Avokado-maki', description: 'Six rolls with avocado', description_fi: 'Kuusi rullaa avokadolla', category: 'maki', price: 6.00, lactose_free: 1, gluten_free: 1, vegan: 1, spicy: 0, image_url: null },
    { id: 13, name: 'Tuna maki', name_fi: 'Tonnikala-maki', description: 'Six rolls with tuna', description_fi: 'Kuusi rullaa tonnikalalla', category: 'maki', price: 7.00, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 14, name: 'Cucumber maki', name_fi: 'Kurkku-maki', description: 'Six rolls with cucumber', description_fi: 'Kuusi rullaa kurkulla', category: 'maki', price: 6.00, lactose_free: 1, gluten_free: 1, vegan: 1, spicy: 0, image_url: null },

    // Rolls
    { id: 15, name: 'Scampi roll', name_fi: 'Scampi-roll', description: 'Scampi tempura, avocado, cream cheese', description_fi: 'Scampitempura, avokado, tuorejuusto', category: 'rolls', price: 12.50, lactose_free: 0, gluten_free: 0, vegan: 0, spicy: 0, image_url: null },
    { id: 16, name: 'Salmon roll', name_fi: 'Lohiroll', description: 'Cucumber, avocado, onion, grilled salmon', description_fi: 'Kurkku, avokado, sipuli, grillattu lohi', category: 'rolls', price: 13.50, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 17, name: 'Veggie cheese roll', name_fi: 'Kasvisjuusto-roll', description: 'Avocado, cream cheese, cucumber, sesame, mayo', description_fi: 'Avokado, tuorejuusto, kurkku, seesam, majoneesi', category: 'rolls', price: 12.50, lactose_free: 0, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 18, name: 'Whitefish roll', name_fi: 'Siika-roll', description: 'Scampi tempura, cream cheese, avocado, grilled whitefish', description_fi: 'Scampitempura, tuorejuusto, avokado, grillattu siika', category: 'rolls', price: 14.50, lactose_free: 0, gluten_free: 0, vegan: 0, spicy: 0, image_url: null },
    { id: 19, name: 'Eggplant roll', name_fi: 'Munakoiso-roll', description: 'Eggplant, vegetable tempura, cream cheese, chili', description_fi: 'Munakoiso, kasvistempura, tuorejuusto, chili', category: 'rolls', price: 14.00, lactose_free: 0, gluten_free: 0, vegan: 0, spicy: 1, image_url: null },

    // Sets
    { id: 20, name: 'Maki set 16 pcs', name_fi: 'Maki-setti 16 kpl', description: 'Salmon, tuna, cucumber and avocado maki', description_fi: 'Lohi-, tonnikala-, kurkku- ja avokado-maki', category: 'sets', price: 11.90, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
    { id: 21, name: 'Small set 10 pcs', name_fi: 'Pieni setti 10 kpl', description: 'Four nigiri and six maki', description_fi: 'Neljä nigiriä ja kuusi maki', category: 'sets', price: 16.00, lactose_free: 0, gluten_free: 0, vegan: 0, spicy: 0, image_url: null },
    { id: 22, name: 'Salmon set 14 pcs', name_fi: 'Lohisetti 14 kpl', description: 'Salmon nigiri and salmon maki', description_fi: 'Lohi-nigiri ja lohimaki', category: 'sets', price: 19.90, lactose_free: 0, gluten_free: 0, vegan: 0, spicy: 0, image_url: null },
    { id: 23, name: 'Vegetarian set 14 pcs', name_fi: 'Vegaani-setti 14 kpl', description: 'Vegetarian nigiri and uramaki', description_fi: 'Kasvisnigiri ja kasvisuramaki', category: 'sets', price: 20.00, lactose_free: 1, gluten_free: 0, vegan: 0, spicy: 0, image_url: null },
    { id: 24, name: 'Mixed set 12 pcs', name_fi: 'Sekasetti 12 kpl', description: 'Four nigiri and one maki', description_fi: 'Neljä nigiriä ja yksi maki', category: 'sets', price: 20.00, lactose_free: 0, gluten_free: 0, vegan: 0, spicy: 0, image_url: null },
    { id: 25, name: 'Nigiri set 16 pcs', name_fi: 'Nigiri-setti 16 kpl', description: 'Salmon, tuna and shrimp nigiri', description_fi: 'Lohi-, tonnikala- ja katkarapu-nigiri', category: 'sets', price: 20.90, lactose_free: 1, gluten_free: 1, vegan: 0, spicy: 0, image_url: null },
];

const Menu = () => {
    const { lang, t } = useLanguage();
    const [activeCategory, setActiveCategory] = useState('all');

    const categories = [
        { id: 'all', label: t.catAll || 'All' },
        { id: 'nigiri', label: t.catNigiri || 'Nigiri' },
        { id: 'maki', label: t.catMaki || 'Maki' },
        { id: 'rolls', label: t.catRolls || 'Rolls' },
        { id: 'sets', label: t.catSets || 'Sets' },
    ];

    const filteredSushi = activeCategory === 'all'
        ? mockSushi
        : mockSushi.filter((item) => item.category === activeCategory);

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

                {/* Сетка кликабельных карточек */}
                <div className="menu-grid">
                    {filteredSushi.map((item) => {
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
}

export default Menu;