import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import useCart from '../context/useCart.js';
import { useSpecialDeals } from '../context/useSpecialDeals.js';
import { DietLegend, DietTags } from '../components/DietTags.jsx';
import { apiUrl } from '../utils/api.js';
import './SushiDetails.css';

const SushiDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { lang, t } = useLanguage();
    const { todayDeal } = useSpecialDeals();
    const { addToCart } = useCart();

    const [item, setItem] = useState(location.state?.item || null);
    const [loading, setLoading] = useState(!location.state?.item);
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    useEffect(() => {
        if (location.state?.item) return;

        const controller = new AbortController();

        fetch(apiUrl(`/api/menu/${id}`), { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error('Not found');
                return res.json();
            })
            .then((data) => {
                setItem(data);
                setLoading(false);
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [id, location.state]);


    if (loading) {
        return <div className="details-container"><p className="details-status">{t.loading || 'Loading...'}</p></div>;
    }

    if (!item) {
        return (
            <div className="details-container">
                <div className="details-wrapper">
                    <p className="details-status">{t.notFound || 'Item not found'}</p>
                    <button className="details-back-btn" onClick={() => navigate(-1)}>
                        ← {t.back || 'Back'}
                    </button>
                </div>
            </div>
        );
    }

    const title = lang === 'FI' && item.name_fi ? item.name_fi : item.name;
    const description = lang === 'FI' && item.description_fi ? item.description_fi : item.description;

    const isTodayDeal = todayDeal && item.id === todayDeal.menuItemId;
    const unitPrice = isTodayDeal
        ? Number((item.price * (1 - todayDeal.discountPercent / 100)).toFixed(2))
        : Number(item.price);

    const handleAddToCart = () => {
        addToCart(item, quantity, unitPrice);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
    };

    return (
        <div className="details-container">
            <div className="details-wrapper">
                <div className="menu-top-bar">
                    <button className="details-back-btn" onClick={() => navigate(-1)}>
                        ← {t.back || 'Back'}
                    </button>
                    <DietLegend />
                </div>

                <div className="details-content">
                    <div className="details-image-box">
                        {item.image_url ? (
                            <img src={item.image_url} alt={title} />
                        ) : (
                            <span>{t.photo || 'Photo'}</span>
                        )}
                    </div>

                    <div className="details-info">
                        <div className="details-header-row">
                            <h1 className="details-title">{title}</h1>
                            {isTodayDeal && (
                                <span className="details-deal-badge">-{todayDeal.discountPercent}%</span>
                            )}
                        </div>

                        <p className="details-description">{description}</p>

                        <div className="details-tags">
                            <DietTags item={item} />
                        </div>

                        {item.contains_allergens && (
                            <p className="details-allergens">
                                <strong>{t.allergens || 'Allergens'}:</strong> {item.contains_allergens}
                            </p>
                        )}

                        <div className="details-price-row">
                            {isTodayDeal ? (
                                <>
                                    <span className="details-old-price">{Number(item.price).toFixed(2)} €</span>
                                    <span className="details-price">{unitPrice.toFixed(2)} €</span>
                                </>
                            ) : (
                                <span className="details-price">{unitPrice.toFixed(2)} €</span>
                            )}
                        </div>

                        <div className="details-actions">
                            <div className="quantity-control">
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                >
                                    −
                                </button>
                                <span>{quantity}</span>
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => q + 1)}
                                >
                                    +
                                </button>
                            </div>

                            <button
                                className={`details-add-btn ${added ? 'added' : ''}`}
                                onClick={handleAddToCart}
                            >
                                {added
                                    ? (t.added || 'Added!')
                                    : `${t.addToCart || 'Add to Cart'} (${(unitPrice * quantity).toFixed(2)} €)`}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SushiDetails;
