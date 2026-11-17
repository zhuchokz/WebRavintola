import { useParams, useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import './SushiDetails.css';

const SushiDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    const { t } = useLanguage();

    const item = location.state?.item || {
        id,
        name: `Sushi name ${id}`,
        description: 'Fresh salmon, sushi rice, nori, avocado, sesame seeds.',
        price: 12.50,
        image_url: null
    };

    const handleAddToCart = () => {
        alert(`${item.name} added!`);
    };

    return (
        <div className="details-container">
            <div className="details-wrapper">
                <Link to="/menu" className="details-back-link">
                    ← {t.backToMenu}
                </Link>

                <div className="details-content">
                    <div className="details-image-box">
                        {item.image_url ? (
                            <img src={item.image_url} alt={item.name} />
                        ) : (
                            <span>{t.photo}</span>
                        )}
                    </div>

                    <div className="details-info">
                        <h1 className="details-title">{item.name}</h1>

                        <div className="details-block">
                            <h3>{t.ingredients}:</h3>
                            <p className="details-desc">{item.description}</p>
                        </div>

                        <div className="details-footer">
                            <div className="details-price">
                                <span>{t.price}: </span>
                                <strong>{item.price.toFixed(2)} €</strong>
                            </div>

                            <button className="details-add-btn" onClick={handleAddToCart}>
                                {t.addToCart}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SushiDetails;
