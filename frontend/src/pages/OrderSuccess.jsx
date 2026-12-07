import { useState, useEffect } from "react";
import { useLocation, Link, Navigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage.js";
import "./OrderSuccess.css";

const RESTAURANT_COORDS = { lat: 60.2587, lon: 24.8447 };

const OrderSuccess = () => {
  const { lang, t } = useLanguage();
  const isFi = lang === "FI";
  const location = useLocation();

  const [orderData] = useState(() => {
    if (location.state?.order) {
      localStorage.setItem("lastOrderData", JSON.stringify(location.state));
      return location.state;
    }
    const saved = localStorage.getItem("lastOrderData");
    return saved ? JSON.parse(saved) : null;
  });

  const [estimatedMinutes, setEstimatedMinutes] = useState(35);
  const [routeInfo, setRouteInfo] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(35 * 60);

  useEffect(() => {
    if (!orderData?.order?.address) return;

    const controller = new AbortController();

    async function fetchDeliveryTime() {
      try {
        const geoRes = await fetch(
          `https://openstreetmap.org{encodeURIComponent(
            orderData.order.address + ", Finland"
          )}&limit=1`,
          { signal: controller.signal }
        );
        const geoData = await geoRes.json();

        if (geoData && geoData.length > 0) {
          const destLat = parseFloat(geoData[0].lat);
          const destLon = parseFloat(geoData[0].lon);

          const routeRes = await fetch(
            `https://project-osrm.org{RESTAURANT_COORDS.lon},${RESTAURANT_COORDS.lat};${destLon},${destLat}?overview=false`,
            { signal: controller.signal }
          );
          const routeJson = await routeRes.json();

          if (routeJson.routes && routeJson.routes.length > 0) {
            const driveSeconds = routeJson.routes[0].duration;
            const distanceKm = (routeJson.routes[0].distance / 1000).toFixed(1);
            const driveMinutes = Math.max(5, Math.round(driveSeconds / 60));

            const totalMinutes = 15 + driveMinutes;

            setRouteInfo({ distanceKm, driveMinutes });
            setEstimatedMinutes(totalMinutes);
            initTimer(orderData.order.id, totalMinutes);
            return;
          }
        }
        initTimer(orderData.order.id, 35);
      } catch (err) {
        if (err.name !== "AbortError") {
          initTimer(orderData.order.id, 35);
        }
      }
    }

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

    fetchDeliveryTime();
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

  const { order, items = [] } = orderData;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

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
    ? ["Tilaus vastaanotettu", "Valmistetaan keittiössä", "Kuljettaja matkalla", "Perillä!"]
    : ["Order confirmed", "Rolling your sushi", "Courier on the way", "Delivered!"];

  return (
    <div className="order-success-container">
      <div className="order-success-wrapper">
        {/* Верхний блок статуса и таймера */}
        <section className="success-hero-card">
          <span className="success-eyebrow">
            {isFi ? `TILAUS #${order.id} VAHVISTETTU` : `ORDER #${order.id} CONFIRMED`}
          </span>

          <h1 className="success-title">
            {isFi
              ? "Kiitos tilauksestasi! Kokkimme aloittivat jo."
              : "Thank you! Our chefs have started rolling."}
          </h1>

          <div className="timer-showcase">
            <div className="timer-box">
              <span className="timer-label">
                {isFi ? "ARVIOITU TOIMITUSAIKA" : "ESTIMATED DELIVERY IN"}
              </span>
              <div className="timer-digits">
                {secondsLeft > 0 ? `${mins}:${secs}` : isFi ? "Perillä!" : "Arrived!"}
              </div>
              {routeInfo && (
                <span className="route-meta">
                  {isFi
                    ? `Etäisyys ${routeInfo.distanceKm} km • ~15 min valmistus + ${routeInfo.driveMinutes} min kuljetus`
                    : `Distance ${routeInfo.distanceKm} km • ~15 min prep + ${routeInfo.driveMinutes} min drive`}
                </span>
              )}
            </div>
          </div>

          {/* Прогресс-бар этапов */}
          <div className="order-steps">
            {steps.map((label, idx) => (
              <div
                key={label}
                className={`step-item ${idx <= currentStep ? "active" : ""}`}
              >
                <div className="step-dot">{idx < currentStep ? "✓" : idx + 1}</div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="success-details-grid">
          <div className="success-card">
            <h2>{isFi ? "Toimitustiedot" : "Delivery Details"}</h2>
            <div className="detail-row">
              <span>{isFi ? "Vastaanottaja" : "Recipient"}</span>
              <strong>{order.customer_name}</strong>
            </div>
            <div className="detail-row">
              <span>{isFi ? "Puhelin" : "Phone"}</span>
              <strong>{order.phone}</strong>
            </div>
            <div className="detail-row">
              <span>{isFi ? "Toimitusosoite" : "Address"}</span>
              <strong>{order.address}</strong>
            </div>
            {order.comment && (
              <div className="detail-row">
                <span>{isFi ? "Lisätiedot" : "Comment"}</span>
                <strong>{order.comment}</strong>
              </div>
            )}
          </div>

          <div className="success-card">
            <h2>{isFi ? "Tilauksen sisältö" : "Order Summary"}</h2>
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
              <span>{isFi ? "Maksettu yhteensä" : "Total Paid"}</span>
              <strong>{Number(order.total).toFixed(2)} €</strong>
            </div>

            <Link to="/menu" className="back-menu-btn">
              {isFi ? "Takaisin ruokalistaan →" : "Back to Menu →"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
