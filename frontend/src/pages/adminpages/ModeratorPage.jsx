import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage.js';
import MenuManager from './MenuManager.jsx';
import SpecialDealsManager from './SpecialDealsManager.jsx';

import './DashboardPages.css';

const ModeratorPage = () => {
    const { t } = useLanguage();
    const [activeSection, setActiveSection] = useState('orders');
    const [filterStatus, setFilterStatus] = useState('all');

    const [orders, setOrders] = useState([
        {
            id: 1042,
            customer: 'Matti Meikäläinen',
            phone: '+358 40 123 4567',
            address: 'Leiritie 1, 01600 Vantaa',
            items: '2x Salmon Nigiri, 1x Philadelphia Roll',
            total: 21.50,
            status: 'new',
            time: '13:40'
        },
        {
            id: 1041,
            customer: 'Anna Virtanen',
            phone: '+358 50 987 6543',
            address: 'Mannerheimintie 20, Helsinki',
            items: '1x Tokyo Set (16 pcs), 2x Ramune Original',
            total: 30.30,
            status: 'preparing',
            time: '13:25'
        }
    ]);

    const handleStatusChange = (id, newStatus) => {
        setOrders((prev) =>
            prev.map((order) => (order.id === id ? { ...order, status: newStatus } : order))
        );
    };

    const filteredOrders = filterStatus === 'all'
        ? orders
        : orders.filter((o) => o.status === filterStatus);

    return (
        <div className="dash-container">
            <div className="dash-page">
                <h1 className="dash-title">{t.modPanelTitle}</h1>

                <div className="dash-tabs">
                    <button
                        className={`dash-tab-btn ${activeSection === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveSection('orders')}
                    >
                        {t.tabOrders || 'Orders'}
                    </button>
                    <button
                        className={`dash-tab-btn ${activeSection === 'menu' ? 'active' : ''}`}
                        onClick={() => setActiveSection('menu')}
                    >
                        {t.tabMenuManage}
                    </button>
                    <button
                        className={`dash-tab-btn ${activeSection === 'deals' ? 'active' : ''}`}
                        onClick={() => setActiveSection('deals')}
                    >
                        {t.tabSpecialDeals}
                    </button>
                </div>
                {activeSection === 'deals' && <SpecialDealsManager />}
                
                {activeSection === 'orders' ? (
                    <>
                        <div className="dash-tabs">
                            {['all', 'new', 'preparing', 'ready', 'completed'].map((st) => (
                                <button
                                    key={st}
                                    className={`dash-tab-btn ${filterStatus === st ? 'active' : ''}`}
                                    onClick={() => setFilterStatus(st)}
                                >
                                    {st === 'all' ? t.filterAll : t[`status${st.charAt(0).toUpperCase() + st.slice(1)}`]}
                                </button>
                            ))}
                        </div>

                        <div className="orders-grid">
                            {filteredOrders.map((order) => (
                                <div key={order.id} className="dash-card order-card">
                                    <div className="order-card-header">
                                        <strong>{t.orderId} #{order.id}</strong>
                                        <span className="order-time">{order.time}</span>
                                    </div>

                                    <div className="order-card-body">
                                        <p><strong>{t.customer}:</strong> {order.customer} ({order.phone})</p>
                                        <p><strong>{t.deliveryAddress}:</strong> {order.address}</p>
                                        <p className="order-items-list"><strong>{t.items}:</strong> {order.items}</p>
                                    </div>

                                    <div className="order-card-footer">
                                        <strong className="order-total">{order.total.toFixed(2)} €</strong>

                                        <select
                                            className={`status-select status-${order.status}`}
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                        >
                                            <option value="new">{t.statusNew}</option>
                                            <option value="preparing">{t.statusPreparing}</option>
                                            <option value="ready">{t.statusReady}</option>
                                            <option value="completed">{t.statusCompleted}</option>
                                            <option value="cancelled">{t.statusCancelled}</option>
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <MenuManager />
                )}
            </div>
        </div>
    );
};

export default ModeratorPage;
