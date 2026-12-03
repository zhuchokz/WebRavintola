import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import './Header.css';

const Header = () => {
    const { lang, setLang, t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('user')) || null;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        try {
            setUser(JSON.parse(localStorage.getItem('user')) || null);
        } catch {
            setUser(null);
        }
    }, [location]);

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        navigate('/');
    };

    const isAdmin = user?.role === 'admin';
    const isModerator = user?.role === 'moderator';

    return (
        <header className="main-header">
            <div className="header-logo">
                <Link to="/">SushiMania</Link>
            </div>

            <div className="header-actions">
                <nav className="header-nav">
                    <Link to="/menu">{t.menu}</Link>

                    {isAdmin && (
                        <Link to="/admin" className="panel-link">
                            {t.adminPanel || 'Admin Panel'}
                        </Link>
                    )}
                    {isModerator && (
                        <Link to="/moderator" className="panel-link">
                            {t.modPanel || 'Moderator'}
                        </Link>
                    )}
                </nav>

                <div className="lang-switch">
                    <button
                        className={`lang-btn ${lang === 'EN' ? 'active-lang' : ''}`}
                        onClick={() => setLang('EN')}
                    >
                        <img src="/enFlag.png" alt="EN" className="icon-flag" />
                    </button>
                    <span>/</span>
                    <button
                        className={`lang-btn ${lang === 'FI' ? 'active-lang' : ''}`}
                        onClick={() => setLang('FI')}
                    >
                        <img src="/fiFlag.png" alt="FI" className="icon-flag" />
                    </button>
                </div>

                <div className="header-cart">
                    <Link to="/cart" className="cart-link">
                        <span>{t.cart}</span>
                        <img src="/cart.png" alt="Cart" className="icon" />
                    </Link>
                </div>

                <div className="auth-section">
                    {user ? (
                        <div className="logged-in">
                            <Link to="/profile" className="profile-link">
                                <span>{t.profile}</span>
                                <img src="/profile.png" alt="Profile" className="icon" />
                            </Link>
                            <button className="logout-btn" onClick={handleLogout}>
                                {t.logout}
                            </button>
                        </div>
                    ) : (
                        <div className="logged-out">
                            <Link to="/login" className="login-btn">
                                {t.login}
                            </Link>
                            <Link to="/register" className="register-btn">
                                {t.register}
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
