import {createContext} from 'react';

/**
 * React context for auth session state.
 * Value shape is provided by {@link AuthProvider}:
 * `{ user, token, login, logout, sessionExpired }`.
 * @type {import('react').Context<object|null>}
 */
const AuthContext = createContext(null);

export default AuthContext;
