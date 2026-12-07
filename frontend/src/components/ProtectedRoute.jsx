import {Navigate, useLocation} from 'react-router-dom';
import useAuth from '../context/useAuth.js';

const ProtectedRoute = ({children, allowedRoles}) => {
  const {user, sessionExpired} = useAuth();
  const location = useLocation();

  if (sessionExpired) {
    return <Navigate to="/" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{from: location}} />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
