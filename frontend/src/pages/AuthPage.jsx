import {useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {useLanguage} from '../context/useLanguage.js';
import useAuth from '../context/useAuth.js';
import {apiUrl} from '../utils/api.js';
import './AuthPage.css';

const AuthPage = ({mode = 'login'}) => {
  const {t} = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const {login} = useAuth();
  const isRegister = mode === 'register';
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    const {name, value} = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister && formData.password !== formData.confirmPassword) {
      setError(t.passwordsMismatch);
      return;
    }

    const payload = {
      email: formData.email,
      password: formData.password,
      ...(isRegister && {name: formData.name}),
    };

    setLoading(true);
    try {
      const response = await fetch(
        apiUrl(isRegister ? '/api/auth/register' : '/api/auth/login'),
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error?.message || data.error || 'Authentication failed'
        );
      }

      if (isRegister) {
        // Registration doesn't return a token; log in afterward.
        navigate('/login', {replace: true});
        return;
      }

      if (!data.user || !data.token) {
        throw new Error('Login response did not include a user and token.');
      }

      login(data.user, data.token);
      navigate(location.state?.from?.pathname || '/menu', {replace: true});
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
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

        <h1 className="auth-title">{isRegister ? t.register : t.login}</h1>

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

          {error && <p role="alert">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? 'Please wait…' : isRegister ? t.register : t.login}
          </button>
        </form>

        <p className="auth-switch-text">
          {isRegister ? t.haveAccount : t.noAccount}{' '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="auth-switch-link"
          >
            {isRegister ? t.switchToLogin : t.switchToRegister}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
