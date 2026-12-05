import {useState} from 'react';
import AuthContext from './auth-context.js';

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || null;
  } catch {
    return null;
  }
};

const readToken = () => localStorage.getItem('token') || null;

const AuthProvider = ({children}) => {
  const [user, setUser] = useState(readUser);
  const [token, setToken] = useState(readToken);

  const login = (nextUser, nextToken) => {
    localStorage.setItem('user', JSON.stringify(nextUser));
    localStorage.setItem('token', nextToken);
    setUser(nextUser);
    setToken(nextToken);
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{user, token, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
};

export {AuthProvider};
