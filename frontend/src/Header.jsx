import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

const Header = () => {
    const [lang, setLang] = useState('EN');
    const [isLoggedIn, setIsLoggedIn] = useState(false); // Demo authorization state

    return (
        <header className="main-header">
            {/* Left: Logo */}
            <div className="header-logo">
                <Link to="/">Sushi Mania</Link>
            </div>

            {/* Right: Menu, Cart (conditional), Language, Profile/Login */}
            <div className="header-actions">
                <nav className="header-nav">
                    <Link to="/menu">Menu</Link>
                </nav>


                {/* Language Switcher */}
                <div className="lang-switch">
                    <button
                        className={lang === 'EN' ? 'active-lang' : ''}
                        onClick={() => setLang('EN')}
                    >
                        EN
                    </button>
                    <span>/</span>
                    <button
                        className={lang === 'FI' ? 'active-lang' : ''}
                        onClick={() => setLang('FI')}
                    >
                        FI
                    </button>
                </div>
                
                {/* condition: Cart renders only if isLoggedIn is true */}
                {isLoggedIn && (
                    <div className="header-cart">
                        <Link to="/cart" className="cart-link">
                            <span className="cart-text">Cart</span>
                        </Link>
                    </div>
                )}

                {/* Authorization Block */}
                <div className="auth-section">
                    {isLoggedIn ? (
                        <div className="logged-in">
                            <Link to="/profile" className="profile-link"> Profile</Link>
                            <button className="logout-btn" onClick={() => setIsLoggedIn(false)}>Log Out</button>
                        </div>
                    ) : (
                        <button className="login-btn" onClick={() => setIsLoggedIn(true)}>
                            Log In
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
