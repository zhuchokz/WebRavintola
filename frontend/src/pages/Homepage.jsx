import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../context/useLanguage.js';
import './HomePage.css';
import sushibg from '../assets/sushibg.jpg';
import { useSpecialDeals } from '../context/SpecialDealsContext.jsx';


const HomePage = () => {
    const { t } = useLanguage();
    const position = [60.2587, 24.8447]; // Metropolia Myyrmäki

    const currentHour = new Date().getHours();
    const isOpen = currentHour >= 10 && currentHour < 21;
    const { todayDeal, todayKey } = useSpecialDeals();
    return (
        <div className="home-container">
            <main className="home-page">
                <section
                    className="hero-section"
                    style={{
                        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35)), url(${sushibg})`
                    }}
                >
                    <h1 className="hero-title">{t.welcome}</h1>
                    <Link to="/menu" className="order-btn">
                        {t.startOrder}
                    </Link>
                </section>

                <section className="info-section">
                    <div className="info-card hours-card">
                        <div className="card-header-with-badge">
                            <h2>{t.openingHours}</h2>
                            <span className={`status-badge ${isOpen ? 'open' : 'closed'}`}>
                                <span className="status-dot"></span>
                                {isOpen ? (t.open || 'Open') : (t.closed || t.open || 'Closed')}
                            </span>
                        </div>

                        <div className="hours-list">
                            <div className="hours-item">
                                <p className="hours-text">{t.monFri}</p>
                            </div>
                            <div className="hours-item">
                                <p className="hours-text">{t.satSun}</p>
                            </div>
                        </div>
                    </div>

                    <div className="info-card center-card">
                        <h2>{t.location}</h2>
                        <MapContainer
                            center={position}
                            zoom={16}
                            scrollWheelZoom={false}
                            className="leaflet-map-box"
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <Marker position={position}>
                                <Popup>
                                    Metropolia SushiMania Myyrmäki <br /> {'Leiritie 1, 01600 Vantaa'}
                                </Popup>
                            </Marker>
                        </MapContainer>
                    </div>

                    <div className="info-card special-card">
                        <div className="card-header-with-badge">
                            <h2>{t.lunchSpecial}</h2>
                            <span className="status-badge open">
                                {t.days?.[todayKey] || todayKey} • -{todayDeal.discountPercent}%
                            </span>
                        </div>
                        <div className="special-content">
                            <div className="special-box">
                                <p className="special-main-text">{todayDeal.title}</p>
                            </div>
                            <div className="special-box">
                                <p className="special-main-text">{todayDeal.description}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default HomePage;
