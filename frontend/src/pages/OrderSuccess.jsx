import {useState, useEffect} from 'react';
import {useLocation, Link, Navigate} from 'react-router-dom';
import {useLanguage} from '../context/useLanguage.js';
import {apiUrl} from '../utils/api.js';
import './OrderSuccess.css';

const DEFAULT_MINUTES = 35;

const OrderSuccess = () => {
  const {lang, t} = useLanguage();
  const isFi = lang === 'FI';
  const location = useLocation();

  const [orderData] = useState(() => {
    if (location.state?.order) {
      localStorage.setItem('lastOrderData', JSON.stringify(location.state));
      return location.state;
    }
    const saved = localStorage.getItem('lastOrderData');
    return saved ? JSON.parse(saved) : null;
  });

  const [estimatedMinutes, setEstimatedMinutes] = useState(DEFAULT_MINUTES);
  const [routeInfo, setRouteInfo] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MINUTES * 60);

  useEffect(() => {
    if (!orderData?.order) return;

    const controller = new AbortController();
    const order = orderData.order;

    function initTimer(orderId, totalMins) {
      const storageKey = `order_deadline_${orderId}`;
      const savedDeadline = localStorage.getItem(storageKey);

      if (savedDeadline) {
        const diff = Math.max(
          0,
          Math.floor((Number(savedDeadline) - Date.now()) / 1000)
        );
        setSecondsLeft(diff);
      } else {
        const deadline = Date.now() + totalMins * 60 * 1000;
        localStorage.setItem(storageKey, String(deadline));
        setSecondsLeft(totalMins * 60);
      }
    }

    async function fetchDeliveryEtaFromBackend() {
      const address = String(order.address || '').trim();
      const city = String(order.city || '').trim();
      const postalCode = String(
        order.postalCode || order.postal_code || ''
      ).trim();

      if (!city || (!address && !postalCode)) {
        initTimer(order.id, DEFAULT_MINUTES);
        return;
      }

      try {
        const res = await fetch(apiUrl('/api/delivery'), {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            address,
            postalCode,
            city,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          initTimer(order.id, DEFAULT_MINUTES);
          return;
        }

        const data = await res.json();

        if (data?.allowed && typeof data.totalMinutes === 'number') {
          const totalMins = Math.max(1, Math.round(data.totalMinutes));
          const driveMins = Math.max(1, Math.round(data.drivingMinutes ?? 0));
          const prepMins = Math.max(1, Math.round(data.prepMinutes ?? 15));

          setRouteInfo({
            distanceKm: Number(data.distanceKm).toFixed(1),
            driveMinutes: driveMins,
            prepMinutes: prepMins,
          });
          setEstimatedMinutes(totalMins);
          initTimer(order.id, totalMins);
          return;
        }

        initTimer(order.id, DEFAULT_MINUTES);
      } catch (err) {
        if (err.name !== 'AbortError') {
          initTimer(order.id, DEFAULT_MINUTES);
        }
      }
    }

    fetchDeliveryEtaFromBackend();
    return () => controller.abort();
  }, [orderData]);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft]);

  if (!orderData?.order) {
    return <Navigate to="/menu" replace />;
  }

  const {order, items = []} = orderData;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const totalSeconds = estimatedMinutes * 60;
  const elapsedRatio = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 1;
  const currentStep =
    secondsLeft === 0
      ? 3
      : elapsedRatio > 0.55
        ? 2
        : elapsedRatio > 0.15
          ? 1
          : 0;

    const steps = isFi
    ? [
        t.orderStepConfirmed || 'Tilaus vastaanotettu',
        t.orderStepPreparing || 'Valmistetaan keittiössä',
        t.orderStepCourier || 'Kuljettaja matkalla',
        t.orderStepDelivered || 'Perillä!',
      ]
    : [
        t.orderStepConfirmed || 'Order confirmed',
        t.orderStepPreparing || 'Rolling your sushi',
        t.orderStepCourier || 'Courier on the way',
        t.orderStepDelivered || 'Delivered!',
      ];

  const eyebrowTemplate =
    t.orderSuccessEyebrow ||
    (isFi ? 'TILAUS #{id} VAHVISTETTU' : 'ORDER #{id} CONFIRMED');

  return (
    <div className="order-success-container">
      <div className="order-success-wrapper">
        <section className="success-hero-card">
          <span className="success-eyebrow">
            {eyebrowTemplate.replace('{id}', order.id ?? '')}
          </span>

          <h1 className="success-title">
            {t.orderSuccessTitle ||
              (isFi
                ? 'Kiitos tilauksestasi! Kokkimme aloittivat jo.'
                : 'Thank you! Our chefs have started rolling.')}
          </h1>

          <div className="timer-showcase">
            <div className="timer-box">
              <span className="timer-label">
                {t.estimatedDeliveryIn ||
                  (isFi ? 'ARVIOITU TOIMITUSAIKA' : 'ESTIMATED DELIVERY IN')}
              </span>
              <div className="timer-digits">
                {secondsLeft > 0
                  ? `${mins}:${secs}`
                  : t.orderArrived || (isFi ? 'Perillä!' : 'Arrived!')}
              </div>
              {routeInfo && (
                <span className="route-meta">
                  {t.distanceLabel || (isFi ? 'Etäisyys' : 'Distance')}{' '}
                  {routeInfo.distanceKm} km • ~{routeInfo.prepMinutes} min{' '}
                  {t.prepTimeLabel || (isFi ? 'valmistus' : 'prep')} +{' '}
                  {routeInfo.driveMinutes} min{' '}
                  {t.drivingTimeLabel || (isFi ? 'kuljetus' : 'drive')}
                </span>
              )}
            </div>
          </div>

          <div className="order-steps">
            {steps.map((label, idx) => (
              <div
                key={idx}
                className={`step-item ${idx <= currentStep ? 'active' : ''}`}
              >
                <div className="step-dot">
                  {idx < currentStep ? '✓' : idx + 1}
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="success-details-grid">
          <div className="success-card">
            <h2>{t.deliveryDetails || (isFi ? 'Toimitustiedot' : 'Delivery Details')}</h2>
            <div className="detail-row">
              <span>{t.recipient || (isFi ? 'Vastaanottaja' : 'Recipient')}</span>
              <strong>{order.customer_name}</strong>
            </div>
            <div className="detail-row">
              <span>{t.phone || (isFi ? 'Puhelin' : 'Phone')}</span>
              <strong>{order.phone}</strong>
            </div>
            <div className="detail-row">
              <span>{t.deliveryAddress || (isFi ? 'Toimitusosoite' : 'Address')}</span>
              <strong>
                {order.address}
                {order.city ? `, ${order.city}` : ''}
              </strong>
            </div>
            {order.comment && (
              <div className="detail-row">
                <span>{t.commentLabel || (isFi ? 'Lisätiedot' : 'Comment')}</span>
                <strong>{order.comment}</strong>
              </div>
            )}
          </div>

          <div className="success-card">
            <h2>{t.orderSummary || (isFi ? 'Tilauksen sisältö' : 'Order Summary')}</h2>
            <div className="ordered-items-list">
              {items.map((item) => {
                const name = isFi && item.name_fi ? item.name_fi : item.name;
                return (
                  <div key={item.id} className="ordered-item-row">
                    <span>
                      {item.quantity} × {name}
                    </span>
                    <strong>{(item.price * item.quantity).toFixed(2)} €</strong>
                  </div>
                );
              })}
            </div>

            <div className="ordered-total-row">
              <span>{t.paidTotal || (isFi ? 'Maksettu yhteensä' : 'Total Paid')}</span>
              <strong>{Number(order.total).toFixed(2)} €</strong>
            </div>

            <Link to="/menu" className="back-menu-btn">
              {t.backToMenu || (isFi ? 'Takaisin ruokalistaan' : 'Back to Menu')} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;

