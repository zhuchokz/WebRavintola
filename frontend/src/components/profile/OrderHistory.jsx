import { useState, useEffect } from 'react';
import { useLanguage } from '../../context/useLanguage.js';
import { apiUrl } from '../../utils/api.js';

const OrderHistory = ({ token }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { lang, t } = useLanguage();
    useEffect(() => {
        if (!token) return;

        fetch(apiUrl('/api/orders/my'), {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => (res.ok ? res.json() : Promise.reject()))
            .then((data) => {
                const list = Array.isArray(data) ? data : data.orders || [];
                setOrders(list);
            })
            .catch(() => setOrders([]))
            .finally(() => setLoading(false));
    }, [token]);

    const getStatusLabel = (status) => {
        const map = {
            new: t.statusNew,
            preparing: t.statusPreparing,
            ready: t.statusReady,
            picked_up: t.statusPickedUp,
            cancelled: t.statusCancelled,
        };
        return map[status] || status;
    };

    return (
        <div className="profile-card">
            <h2>{t.orderHistory}</h2>

            {loading ? (
                <p className="orders-empty">{t.pleaseWait}</p>
            ) : orders.length === 0 ? (
                <p className="orders-empty">{t.noOrders}</p>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div key={order.id} className="order-history-item">
                            <div className="order-history-top">
                                <div className="order-meta">
                                    <span className="order-number">#{order.id}</span>
                                    <span className="order-date">
                                        {new Date(order.created_at).toLocaleString(
                                            lang === 'FI' ? 'fi-FI' : 'en-GB',
                                            {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            }
                                        )}
                                    </span>
                                </div>

                                <span className={`order-status status-${order.status}`}>
                                    {getStatusLabel(order.status)}
                                </span>
                            </div>

                            {order.items?.length > 0 && (
                                <ul className="order-items-mini">
                                    {order.items.map((item, idx) => (
                                        <li key={idx}>
                                            <span>
                                                {item.name_snapshot || item.name} × {item.quantity}
                                            </span>
                                            <span>
                                                {(item.price * item.quantity).toFixed(2)} €
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="order-history-footer">
                                <span>{t.orderTotal}</span>
                                <strong>{Number(order.total).toFixed(2)} €</strong>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;
