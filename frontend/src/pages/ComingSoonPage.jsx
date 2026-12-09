import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage.js";
import "./ComingSoonPage.css";

const ComingSoonPage = ({ titleFi, titleEn }) => {
  const { lang } = useLanguage();
  const isFi = lang === "FI";

  return (
    <div className="soon-container">
      <div className="soon-card">
        <h1 className="soon-title">{isFi ? titleFi : titleEn}</h1>
        <p className="soon-text">
          {isFi
            ? "Tämä sivu on työn alla."
            : "This page is under construction."}
        </p>
        <p className="soon-note">
          {isFi
            ? "Sivu avataan myöhemmin — kiitos kärsivällisyydestä."
            : "This page will be available soon — thanks for your patience."}
        </p>
        <Link to="/" className="soon-back">
          {isFi ? "← Takaisin etusivulle" : "← Back to home"}
        </Link>
      </div>
    </div>
  );
};

export default ComingSoonPage;
