import { Link } from "react-router-dom";
import "./Footer.css";
import { useLanguage } from "../context/useLanguage.js";

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="main-footer">
      <div className="footer-content">
        <span className="footer-copyright">
          {t.footerCopyright ||
            "© 2026 SushiMania — The Original Taste of Myyrmäki"}
        </span>
        <nav className="footer-links">
          <Link to="/contact" className="footer-link">
            {t.contact || "Contact"}
          </Link>
          <Link to="/privacy" className="footer-link">
            Privacy Policy
          </Link>
          <Link to="/instagram" className="footer-link">
            Instagram{" "}
            <img src="/ig_icon.webp" alt="instagram" className="icon" />
          </Link>
          <Link to="/facebook" className="footer-link">
            Facebook{" "}
            <img src="/Facebook_icon.webp" alt="facebook" className="icon" />
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
