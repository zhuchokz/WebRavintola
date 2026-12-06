import {useEffect, useState} from 'react';
import {useLanguage} from '../../context/useLanguage.js';
import MenuManager from './MenuManager.jsx';
import './DashboardPages.css';
import SpecialDealsManager from './SpecialDealsManager.jsx';
import {apiFetch} from '../../utils/api.js';

const AdminPage = () => {
  const {t} = useLanguage();
  const [activeTab, setActiveTab] = useState('menu');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState('');
  const [savingUserId, setSavingUserId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadUsers = async () => {
      try {
        const response = await apiFetch('/api/users', {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error?.message || data.error || 'Failed to load users'
          );
        }
        if (!Array.isArray(data)) {
          throw new Error('Unexpected users response from server');
        }

        setUsers(data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setUsersError(error.message || 'Failed to load users');
        }
      } finally {
        if (!controller.signal.aborted) {
          setUsersLoading(false);
        }
      }
    };

    loadUsers();
    return () => controller.abort();
  }, []);

  const handleRoleChange = async (userId, role) => {
    setSavingUserId(userId);
    setUsersError('');

    try {
      const response = await apiFetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({role}),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || data.error || 'Failed to update user role'
        );
      }
      if (!data.user) {
        throw new Error('Unexpected user response from server');
      }

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === data.user.id ? data.user : user
        )
      );
    } catch (error) {
      setUsersError(error.message || 'Failed to update user role');
    } finally {
      setSavingUserId(null);
    }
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
            {usersError && <p role="alert">{usersError}</p>}
            {usersLoading ? (
              <p>{t.pleaseWait || 'Loading users...'}</p>
            ) : users.length === 0 && !usersError ? (
              <p>{t.noUsers || 'No users found.'}</p>
            ) : (
              users.map((user) => (
                <div key={user.id} className="dash-card admin-item-row">
                  <div className="admin-item-info">
                    <strong>{user.name}</strong>
                    <p>{user.email}</p>
                  </div>
                  <div className="admin-item-controls">
                    <label htmlFor={`user-role-${user.id}`}>{t.role}:</label>
                    <select
                      id={`user-role-${user.id}`}
                      className="role-select"
                      value={user.role}
                      disabled={savingUserId !== null}
                      onChange={(e) =>
                        handleRoleChange(user.id, e.target.value)
                      }
                    >
                      <option value="customer">
                        {t.customer || 'Customer'}
                      </option>
                      <option value="moderator">
                        {t.moderator || 'Moderator'}
                      </option>
                      <option value="admin">{t.admin || 'Admin'}</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
