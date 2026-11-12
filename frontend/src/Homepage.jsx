import { Link } from 'react-router-dom';
import { useLanguage } from './LanguageContext.jsx';
import './css/HomePage.css';

const HomePage = () => {
    const { t } = useLanguage();

    return (
        <div className="home-container">
            <main className="home-page">
                <section className="hero-section">
                    <h1 className="hero-title">{t.welcome}</h1>
                    <Link to="/menu" className="order-btn">
                        {t.startOrder}
                    </Link>
                </section>

                <section className="info-section">
                    <div className="info-card">
                        <h2>{t.openingHours}</h2>
                        <p>{t.monFri}</p>
                        <p>{t.satSun}</p>
                    </div>

                    <div className="info-card center-card">
                        <h2>{t.location}</h2>
                        <div className="map-placeholder">
                            <span>Map?</span>
                        </div>
                        <p className="address-text">{t.address}</p>
                    </div>

                    <div className="info-card">
                        <h2>{t.lunchSpecial}</h2>
                        <p>{t.specialsText}</p>
                        <p>{t.dealsText}</p>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default HomePage;
