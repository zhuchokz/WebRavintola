import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from './LanguageContext.jsx';
import './css/HomePage.css';

const HomePage = () => {
    const { t } = useLanguage();
    const position = [60.2587, 24.8447]; // Metropolia Myyrmäki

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
                        <MapContainer 
                            center={position} 
                            zoom={16} 
                            scrollWheelZoom={false}
                            style={{ height: '200px', width: '100%', borderRadius: '8px', zIndex: 1 }}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <Marker position={position}>
                                <Popup>
                                    Metropolia Sushi Myyrmäki <br /> {'Leiritie 1, 01600 Vantaa'}
                                </Popup>
                            </Marker>
                        </MapContainer>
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
