import { Link } from 'react-router-dom';
import './css/HomePage.css';

const HomePage = () => {
    return (
        <div className="home-container">
            <main className="home-page">
                {/* Hero Banner  */}
                <section className="hero-section">
                    <h1 className="hero-title">Welcome to our Sushi Mania</h1>
                    <Link to="/menu" className="order-btn">
                        Start to order
                    </Link>
                </section>

                {/* Info Cards */}
                <section className="info-section">
                    <div className="info-card">
                        <h2>Opening Hours</h2>
                        <p>Mon - Fri: 11.00 - 21.00</p>
                        <p>Sat - Sun : 12.00 - 22.00</p>
                    </div>

                    <div className="info-card center-card">
                        <h2>Our location</h2>
                        <div className="map-placeholder">
                            <span>Map</span>
                        </div>
                        <p className="address-text">Adress</p>
                    </div>

                    <div className="info-card">
                        <h2>Lunch Special</h2>
                        <p>Here Specials deals</p>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default HomePage;
