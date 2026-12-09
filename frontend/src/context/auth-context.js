import {createContext} from 'react';

/**
 * React context for auth session state.
 * Value shape is provided by {@link AuthProvider}:
 * `{ user, token, login, logout, sessionExpired }`.
 * @type {Object|null}
 */
const AuthContext = createContext(null);

export default AuthContext;
