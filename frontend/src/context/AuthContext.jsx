import {useState} from 'react';
import AuthContext from './auth-context.js';

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || null;
  } catch {
    return null;
  }
};

const AuthProvider = ({children}) => {
  const [user, setUser] = useState(readUser);

  const login = (nextUser, token) => {
    localStorage.setItem('user', JSON.stringify(nextUser));
    localStorage.setItem('token', token);
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{user, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
};

export {AuthProvider};
