import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage.js';
import MenuManager from './MenuManager.jsx';
import './DashboardPages.css';
import SpecialDealsManager from './SpecialDealsManager.jsx';


const AdminPage = () => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('menu');

    const [users, setUsers] = useState([
        { id: 1, name: 'Admin User', email: 'admin@sushimania.fi', role: 'admin' },
        { id: 2, name: 'Kitchen Staff', email: 'mod@sushimania.fi', role: 'moderator' },
        { id: 3, name: 'Matti Meikäläinen', email: 'matti@example.fi', role: 'user' },
    ]);

    const handleRoleChange = (userId, newRole) => {
        setUsers((prev) =>
            prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
    };

    return (
        <div className="dash-container">
            <div className="dash-page">
                <h1 className="dash-title">{t.adminPanelTitle}</h1>

                <div className="dash-tabs">
                    <button
                        className={`dash-tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
                        onClick={() => setActiveTab('menu')}
                    >
                        {t.tabMenuManage}
                    </button>
                    <button
                        className={`dash-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        {t.tabUsersManage}
                    </button>
                    <button
                        className={`dash-tab-btn ${activeTab === 'deals' ? 'active' : ''}`}
                        onClick={() => setActiveTab('deals')}
                    >
                        {t.tabSpecialDeals}
                    </button>   
                </div>

                {activeTab === 'menu' ? (
                    <MenuManager />
                ) : activeTab === 'deals' ? (
                    <SpecialDealsManager />
                ) : (
                    <div className="admin-list users-list">
                        {users.map((user) => (
                            <div key={user.id} className="dash-card admin-item-row">
                                <div className="admin-item-info">
                                    <strong>{user.name}</strong>
                                    <p>{user.email}</p>
                                </div>
                                <div className="admin-item-controls">
                                    <label>{t.role}:</label>
                                    <select
                                        className="role-select"
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                    >
                                        <option value="user">User</option>
                                        <option value="moderator">Moderator</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPage;
