import {useEffect, useState} from 'react';
import {useLanguage} from '../../context/useLanguage.js';
import MenuManager from './MenuManager.jsx';
import SpecialDealsManager from './SpecialDealsManager.jsx';
import {apiFetch} from '../../utils/api.js';

import './DashboardPages.css';

const ModeratorPage = () => {
  const {t} = useLanguage();
  const [activeSection, setActiveSection] = useState('orders');
  const [filterStatus, setFilterStatus] = useState('all');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [savingOrderId, setSavingOrderId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadOrders = async () => {
      try {
        const response = await apiFetch('/api/orders', {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error?.message || data.error || 'Failed to load orders'
          );
        }
        if (!Array.isArray(data)) {
          throw new Error('Unexpected orders response from server');
        }

        setOrders(data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setOrdersError(error.message || 'Failed to load orders');
        }
      } finally {
        if (!controller.signal.aborted) {
          setOrdersLoading(false);
        }
      }
    };

    loadOrders();
    return () => controller.abort();
  }, []);

  const handleStatusChange = async (id, status) => {
    setSavingOrderId(id);
    setOrdersError('');

    try {
      const response = await apiFetch(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({status}),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || data.error || 'Failed to update order status'
        );
      }
      if (!data.order) {
        throw new Error('Unexpected order response from server');
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === data.order.id ? data.order : order
        )
      );
    } catch (error) {
      setOrdersError(error.message || 'Failed to update order status');
    } finally {
      setSavingOrderId(null);
    }
  };

  const filteredOrders =
    filterStatus === 'all'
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
              {[
                'all',
                'new',
                'preparing',
                'ready',
                'picked_up',
                'cancelled',
              ].map((st) => (
                <button
                  key={st}
                  className={`dash-tab-btn ${filterStatus === st ? 'active' : ''}`}
                  onClick={() => setFilterStatus(st)}
                >
                  {st === 'all'
                    ? t.filterAll || 'All'
                    : st === 'picked_up'
                      ? t.statusPickedUp || 'Picked up'
                      : t[
                          `status${st.charAt(0).toUpperCase() + st.slice(1)}`
                        ] || st}
                </button>
              ))}
            </div>

            <div className="orders-grid">
              {ordersError && <p role="alert">{ordersError}</p>}
              {ordersLoading ? (
                <p>{t.pleaseWait || 'Loading orders...'}</p>
              ) : filteredOrders.length === 0 && !ordersError ? (
                <p>{t.noOrders || 'No orders found.'}</p>
              ) : (
                filteredOrders.map((order) => (
                  <div key={order.id} className="dash-card order-card">
                    <div className="order-card-header">
                      <strong>
                        {t.orderId} #{order.id}
                      </strong>
                      <span className="order-time">
                        {new Date(order.created_at).toLocaleString()}
                      </span>
                    </div>

                    <div className="order-card-body">
                      <p>
                        <strong>{t.customer}:</strong> {order.customer_name} (
                        {order.phone})
                      </p>
                      <p>
                        <strong>{t.deliveryAddress}:</strong> {order.address}
                      </p>
                      <p className="order-items-list">
                        <strong>{t.items}:</strong>{' '}
                        {order.items
                          ?.map(
                            (item) => `${item.quantity}x ${item.name_snapshot}`
                          )
                          .join(', ') || '—'}
                      </p>
                    </div>

                    <div className="order-card-footer">
                      <strong className="order-total">
                        {Number(order.total).toFixed(2)} €
                      </strong>

                      <select
                        className={`status-select status-${order.status}`}
                        value={order.status}
                        disabled={savingOrderId !== null}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                      >
                        <option value="new">{t.statusNew}</option>
                        <option value="preparing">{t.statusPreparing}</option>
                        <option value="ready">{t.statusReady}</option>
                        <option value="picked_up">{t.statusPickedUp}</option>
                        <option value="cancelled">{t.statusCancelled}</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : activeSection === 'menu' ? (
          <MenuManager />
        ) : (
          <SpecialDealsManager />
        )}
      </div>
    </div>
  );
};

export default ModeratorPage;
