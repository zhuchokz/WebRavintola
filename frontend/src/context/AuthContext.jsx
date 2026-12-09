import {useCallback, useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import AuthContext from './auth-context.js';

/**
 * Remove stored user and JWT from `localStorage`.
 * @returns {void}
 */
const clearStoredAuth = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

/**
 * Read JWT `exp` as a millisecond timestamp, or `0` if invalid.
 * @param {string} token JWT string
 * @returns {number}
 */
const getTokenExpiry = (token) => {
  try {
    const encodedPayload = token.split('.')[1];
    if (!encodedPayload) return 0;

    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))
    );

    return typeof payload.exp === 'number' ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

/**
 * Restore session from `localStorage`, clearing auth if the JWT is missing or expired.
 * @returns {{user: object|null, token: string|null, expired: boolean}}
 */
const readSession = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    clearStoredAuth();
    return {user: null, token: null, expired: false};
  }

  if (getTokenExpiry(token) <= Date.now()) {
    clearStoredAuth();
    return {user: null, token: null, expired: true};
  }

  try {
    const user = JSON.parse(localStorage.getItem('user')) || null;
    if (!user) {
      clearStoredAuth();
      return {user: null, token: null, expired: false};
    }

    return {user, token, expired: false};
  } catch {
    clearStoredAuth();
    return {user: null, token: null, expired: false};
  }
};

/**
 * Provides auth state (`user`, `token`, `login`, `logout`, `sessionExpired`).
 * Schedules logout when the JWT expires and redirects home on expiry.
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 * @returns {import('react').ReactElement}
 */
const AuthProvider = ({children}) => {
  const navigate = useNavigate();
  const [session, setSession] = useState(readSession);
  const {user, token, expired} = session;

  /**
   * Persist a logged-in user and JWT.
   * @param {object} nextUser Safe user object from the API
   * @param {string} nextToken JWT
   * @returns {void}
   */
  const login = useCallback((nextUser, nextToken) => {
    localStorage.setItem('user', JSON.stringify(nextUser));
    localStorage.setItem('token', nextToken);
    setSession({user: nextUser, token: nextToken, expired: false});
  }, []);

  /**
   * Clear the session. When `sessionExpired` is true, navigate home.
   * @param {boolean} [sessionExpired=false]
   * @returns {void}
   */
  const logout = useCallback((sessionExpired = false) => {
    clearStoredAuth();
    setSession({user: null, token: null, expired: sessionExpired});
    if (sessionExpired) navigate('/', {replace: true});
  }, [navigate]);

  useEffect(() => {
    if (expired) navigate('/', {replace: true});
  }, [expired, navigate]);

  useEffect(() => {
    if (!token) return undefined;

    const expiresAt = getTokenExpiry(token);
    const timeoutId = window.setTimeout(
      () => logout(true),
      Math.max(0, expiresAt - Date.now())
    );
    const checkExpiry = () => {
      if (Date.now() >= expiresAt) logout(true);
    };

    document.addEventListener('visibilitychange', checkExpiry);
    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', checkExpiry);
    };
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{user, token, login, logout, sessionExpired: expired}}
    >
      {children}
    </AuthContext.Provider>
  );
};

export {AuthProvider};
