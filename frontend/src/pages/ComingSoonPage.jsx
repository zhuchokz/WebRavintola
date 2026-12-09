import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage.js";
import "./ComingSoonPage.css";

const ComingSoonPage = ({ titleKey }) => {
  const { t } = useLanguage();

  return (
    <div className="soon-container">
      <div className="soon-card">
        <h1 className="soon-title">{t[titleKey]}</h1>
        <p className="soon-text">{t.comingSoonText}</p>
        <p className="soon-note">{t.comingSoonNote}</p>
        <Link to="/" className="soon-back">
          ← {t.backToHome}
        </Link>
      </div>
    </div>
  );
};

export default ComingSoonPage;
