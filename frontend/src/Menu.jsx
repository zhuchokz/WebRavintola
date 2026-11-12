import { useLanguage } from './LanguageContext.jsx';
import './css/Menu.css';

const Menu = () => {
    const { t } = useLanguage();

    //tämän sijaan tulee tiedot db:stä
    const sushiItems = Array.from({ length: 15 }, (_, index) => ({
        id: index + 1,
        name: 'Sushi name',
        image_url: null
    }));

    return (
        <div className="menu-container">
            <div className="menu-wrapper">
                <h1 className="menu-title">{t.menu}</h1>
                <div className="menu-grid">
                    {sushiItems.map((item) => (
                        <div key={item.id} className="menu-card">
                            <div className="menu-image-placeholder">
                                {item.image_url ? (
                                    <img 
                                        src={item.image_url} 
                                        alt={item.name} 
                                    />
                                ) : (
                                    <span>{t.photo}</span>
                                )}
                            </div>
                            <p className="menu-item-name">
                                {item.name}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Menu;
