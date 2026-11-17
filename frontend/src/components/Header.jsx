import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import './Header.css';

const Header = () => {
    const { lang, setLang, t } = useLanguage();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    return (
        <header className="main-header">
            <div className="header-logo">
                <Link to="/">SushiMania</Link>
            </div>

            <div className="header-actions">
                <nav className="header-nav">
                    <Link to="/menu">{t.menu}</Link>
                </nav>

                <div className="lang-switch">
                    <button
                        className={`lang-btn ${lang === 'EN' ? 'active-lang' : ''}`}
                        onClick={() => setLang('EN')}
                    >
                        En
                    </button>
                    <span>/</span>
                    <button
                        className={`lang-btn ${lang === 'FI' ? 'active-lang' : ''}`}
                        onClick={() => setLang('FI')}
                    >
                        Fi
                    </button>
                </div>
                
                {isLoggedIn && (
                    <div className="header-cart">
                        <Link to="/cart" className="cart-link">{t.cart}</Link>
                    </div>
                )}

                <div className="auth-section">
                    {isLoggedIn ? (
                        <div className="logged-in">
                            <Link to="/profile" className="profile-link">{t.profile}</Link>
                            <button className="logout-btn" onClick={() => setIsLoggedIn(false)}>
                                {t.logout}
                            </button>
                        </div>
                    ) : (
                        <button className="login-btn" onClick={() => setIsLoggedIn(true)}>
                            {t.login}
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
