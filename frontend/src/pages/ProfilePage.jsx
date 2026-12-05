import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import useAuth from '../context/useAuth.js';
import ProfileDetailsForm from '../components/profile/ProfileDetailsForm.jsx';
import PasswordChangeForm from '../components/profile/PasswordChangeForm.jsx';
import OrderHistory from '../components/profile/OrderHistory.jsx';
import './ProfilePage.css';

const ProfilePage = () => {
    const { t } = useLanguage();
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!user) {
            navigate('/login', { replace: true });
        }
    }, [user, navigate]);

    if (!user) return null;

    return (
        <div className="profile-container">
            <div className="profile-wrapper">
                <div className="profile-header">
                    <h1 className="profile-title">{t.profile}</h1>
                    {user.role && <span className="profile-role-badge">{user.role}</span>}
                </div>

                <div className="profile-grid">
                    <div className="profile-forms-column">
                        <ProfileDetailsForm
                            user={user}
                            token={token}
                            onUserUpdated={(updated) => login(updated, token)}
                        />
                        <PasswordChangeForm userId={user.id} token={token} />
                    </div>

                    <OrderHistory userId={user.id} token={token} />
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
