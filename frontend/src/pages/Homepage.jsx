import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import markerIconUrl from 'leaflet/dist/images/marker-icon.png';
import markerIconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../context/useLanguage.js';
import './HomePage.css';
import sushibg from '../assets/sushibg.jpg';
import { useSpecialDeals } from '../context/useSpecialDeals.js';

const restaurantIcon = L.icon({
    iconUrl: markerIconUrl,
    iconRetinaUrl: markerIconRetinaUrl,
    shadowUrl: markerShadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const HomePage = () => {
    const { t } = useLanguage();
    const position = [60.2587, 24.8447]; // Metropolia Myyrmäki

    const now = new Date();
    const currentDay = now.getDay();
    const currentHour = now.getHours();
    const isWeekend = currentDay === 0 || currentDay === 6;
    const isOpen = isWeekend
        ? currentHour >= 12 && currentHour < 22
        : currentHour >= 11 && currentHour < 21;

    const { todayDeal, todayKey } = useSpecialDeals();

    return (
        <div className="home-container">
            <main className="home-page">
                <section className="hero-split">
                    <div className="hero-left">
                        <span className="hero-eyebrow">
                            {t.heroEyebrow}
                        </span>
                        <h1 className="hero-serif-title">
                            {t.heroTitleTop} <br />
                            {t.heroTitleMid} <span className="hero-italic">{t.heroTitleAccent}</span> <br />
                            {t.heroTitleBottom}
                        </h1>

                        <div className="hero-cta-row">
                            <Link to="/menu" className="dark-pill-btn">
                                {t.startOrder} →
                            </Link>
                            <div className="hero-rating">
                                <span className="rating-score">5.0 ★</span>
                                <span className="rating-label">
                                    {t.heroRatingLabel}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="hero-right">
                        <img
                            src={sushibg}
                            alt="SushiMania selection"
                            className="hero-photo"
                        />
                    </div>
                </section>

                <section className="brand-strip">
                    <div className="brand-strip-story">
                        <span className="strip-label">
                            {t.stripBadge}
                        </span>
                        <h2 className="strip-title">
                            {t.stripTitle}
                        </h2>
                        <p className="strip-desc">{t.stripDesc}</p>
                        <p className="strip-desc">{t.stripDesc2}</p>
                    </div>

                    <div className="brand-strip-pillars">
                        <div className="pillar-item">
                            <span className="pillar-num">01</span>
                            <div className="pillar-text">
                                <h3>{t.pillar1Title}</h3>
                                <p>{t.pillar1Desc}</p>
                            </div>
                        </div>
                        <div className="pillar-item">
                            <span className="pillar-num">02</span>
                            <div className="pillar-text">
                                <h3>{t.pillar2Title}</h3>
                                <p>{t.pillar2Desc}</p>
                            </div>
                        </div>
                        <div className="pillar-item">
                            <span className="pillar-num">03</span>
                            <div className="pillar-text">
                                <h3>{t.pillar3Title}</h3>
                                <p>{t.pillar3Desc}</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="info-section">
                    <div className="info-card">
                        <div className="card-header-with-badge">
                            <h2>{t.openingHours}</h2>
                            <span className={`status-badge ${isOpen ? 'open' : 'closed'}`}>
                                <span className="status-dot"></span>
                                {isOpen ? t.open : t.closed}
                            </span>
                        </div>

                        <p className="card-lead">
                            {t.hoursLead}
                        </p>

                        <div className="hours-list">
                            <div className="hours-item">
                                <p className="hours-text">{t.monFri}</p>
                            </div>
                            <div className="hours-item">
                                <p className="hours-text">{t.satSun}</p>
                            </div>
                        </div>
                    </div>

                    <div className="info-card">
                        <div className="card-header-with-badge">
                            <h2>{t.location}</h2>
                            <span className="location-address">Leiritie 1, Vantaa</span>
                        </div>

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
                            <Marker position={position} icon={restaurantIcon}>
                                <Popup>
                                    Metropolia SushiMania Myyrmäki <br /> Leiritie 1, 01600 Vantaa
                                </Popup>
                            </Marker>
                        </MapContainer>
                    </div>

                    <div className="info-card">
                        <div className="card-header-with-badge">
                            <h2>{t.lunchSpecial}</h2>
                            <span className="status-badge deal-badge">
                                {todayDeal.discountPercent > 0
                                    ? `${t.days[todayKey]} • -${todayDeal.discountPercent}%`
                                    : t.baseDealBadge}
                            </span>

                        </div>

                        <div className="special-highlight-box">
                            <h3 className="special-title">{todayDeal.title}</h3>
                            <p className="special-desc">{todayDeal.description}</p>
                        </div>

                        <p className="special-base-note">
                            {t.baseDiscountNote}
                        </p>

                        <Link to="/menu" className="special-action-link">
                            {t.claimDeal} →
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default HomePage;
