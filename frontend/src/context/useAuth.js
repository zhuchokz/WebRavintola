import {useContext} from 'react';
import AuthContext from './auth-context.js';

/**
 * Access the auth session from {@link AuthProvider}.
 * @returns {{
 *   user: object|null,
 *   token: string|null,
 *   login: function(object, string): void,
 *   logout: function(boolean=): void,
 *   sessionExpired: boolean
 * }}
 * @throws {Error} When used outside `AuthProvider`
 */
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default useAuth;
