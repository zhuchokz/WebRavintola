import {Navigate, useLocation} from 'react-router-dom';
import useAuth from '../context/useAuth.js';

/**
 * Gate a route by auth session and allowed roles.
 * Redirects home on expired session or wrong role; to `/login` when logged out.
 * @param {object} props
 * @param {import('react').ReactNode} props.children Protected content
 * @param {string[]} props.allowedRoles Roles such as `customer`, `moderator`, `admin`
 * @returns {import('react').ReactNode}
 */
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
