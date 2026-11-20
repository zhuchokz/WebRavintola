import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import './AuthPage.css';

const AuthPage = ({ mode = 'login' }) => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const isRegister = mode === 'register';

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isRegister && formData.password !== formData.confirmPassword) {
            alert(t.passwordsMismatch);
            return;
        }

        // tähän tulee fetch('/api/auth/login') tai fetch('/api/auth/register')
        alert(`${isRegister ? t.register : t.login}: ${formData.email}`);
        navigate('/profile');
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-tabs">
                    <Link
                        to="/login"
                        className={`auth-tab ${!isRegister ? 'active' : ''}`}
                    >
                        {t.login}
                    </Link>
                    <Link
                        to="/register"
                        className={`auth-tab ${isRegister ? 'active' : ''}`}
                    >
                        {t.register}
                    </Link>
                </div>

                <h1 className="auth-title">
                    {isRegister ? t.register : t.login}
                </h1>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="auth-field">
                            <label htmlFor="name">{t.fullName}</label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder={t.fullNamePlaceholder}
                                required
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label htmlFor="email">{t.email}</label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder={t.emailPlaceholder}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">{t.password}</label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder={t.passwordPlaceholder}
                            required
                        />
                    </div>

                    {isRegister && (
                        <div className="auth-field">
                            <label htmlFor="confirmPassword">{t.confirmPassword}</label>
                            <input
                                id="confirmPassword"
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder={t.passwordPlaceholder}
                                required
                            />
                        </div>
                    )}

                    <button type="submit" className="auth-submit-btn">
                        {isRegister ? t.register : t.login}
                    </button>
                </form>

                <p className="auth-switch-text">
                    {isRegister ? t.haveAccount : t.noAccount}{' '}
                    <Link to={isRegister ? '/login' : '/register'} className="auth-switch-link">
                        {isRegister ? t.switchToLogin : t.switchToRegister}
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default AuthPage;
