import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../context/useLanguage.js';
import './HomePage.css';
import sushibg from '../assets/sushibg.jpg';
import { useSpecialDeals } from '../context/useSpecialDeals.js';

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
                            {t.heroEyebrow || 'EST. 2026 • THE ORIGINAL SUSHI EXPERIENCE'}
                        </span>
                        <h1 className="hero-serif-title">
                            {t.heroTitleTop || 'The First Taste'} <br />
                            {t.heroTitleMid || 'of'} <span className="hero-italic">{t.heroTitleAccent || 'Unmatched'}</span> <br />
                            {t.heroTitleBottom || 'Sushi'}
                        </h1>

                        <div className="hero-cta-row">
                            <Link to="/menu" className="dark-pill-btn">
                                {t.startOrder} →
                            </Link>
                            <div className="hero-rating">
                                <span className="rating-score">5.0 ★</span>
                                <span className="rating-label">
                                    {t.heroRatingLabel || 'Unmatched taste • Est. 2026'}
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
                            {t.stripBadge || 'OUR STORY • SINCE 2026'}
                        </span>
                        <h2 className="strip-title">
                            {t.stripTitle || 'The First Boutique Sushi Kitchen in Myyrmäki'}
                        </h2>
                        <p className="strip-desc">
                            {t.stripDesc ||
                                'Founded in 2026 in Myyrmäki as the very first of its kind, SushiMania was created with a single ambition: to craft a taste you will never forget. We moved away from pre-packed supermarket boxes to bring authentic, made-to-order Japanese craftsmanship straight to your table.'}
                        </p>
                        <p className="strip-desc">
                            {t.stripDesc2 ||
                                'Every piece of hand-rolled nigiri, classic maki, signature roll, and generous sushi set is shaped the exact minute you order — using warm, delicately seasoned rice and silky fresh salmon. Pair your meal with ceremonial-grade Japanese matcha, fragrant green tea, or chilled craft kombucha for a complete experience.'}
                        </p>
                    </div>

                    <div className="brand-strip-pillars">
                        <div className="pillar-item">
                            <span className="pillar-num">01</span>
                            <div className="pillar-text">
                                <h3>{t.pillar1Title || 'Rolled to Order'}</h3>
                                <p>{t.pillar1Desc || 'Never pre-packed — every roll and nigiri is shaped the minute you place your order.'}</p>
                            </div>
                        </div>
                        <div className="pillar-item">
                            <span className="pillar-num">02</span>
                            <div className="pillar-text">
                                <h3>{t.pillar2Title || 'First in 2026'}</h3>
                                <p>{t.pillar2Desc || 'Myyrmäki’s original sushi pioneer, setting a new standard for unforgettable flavor.'}</p>
                            </div>
                        </div>
                        <div className="pillar-item">
                            <span className="pillar-num">03</span>
                            <div className="pillar-text">
                                <h3>{t.pillar3Title || 'Matcha & Tea Bar'}</h3>
                                <p>{t.pillar3Desc || 'Ceremonial Japanese matcha, roasted green tea & refreshing craft kombucha.'}</p>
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
                                {isOpen ? (t.open || 'Open') : (t.closed || 'Closed')}
                            </span>
                        </div>

                        <p className="card-lead">
                            {t.hoursLead || 'Myyrmäki’s #1 sushi pioneer since 2026 — rolled fresh every single day.'}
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
                            <Marker position={position}>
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
                                    ? `${t.days?.[todayKey] || todayKey} • -${todayDeal.discountPercent}%`
                                    : '30€+ • -10%'}
                            </span>

                        </div>

                        <div className="special-highlight-box">
                            <h3 className="special-title">{todayDeal.title}</h3>
                            <p className="special-desc">{todayDeal.description}</p>
                        </div>

                        <p className="special-base-note">
                            {t.baseDiscountNote ||
                                'Note: Special offers and discounts cannot be combined.'}
                        </p>

                        <Link to="/menu" className="special-action-link">
                            {t.claimDeal || t.startOrder} →
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default HomePage;
