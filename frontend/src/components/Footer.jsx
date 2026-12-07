import { Link } from 'react-router-dom';
import './Footer.css';
import { useLanguage } from '../context/useLanguage.js';

const Footer = () => {
    const { t } = useLanguage();

    return (
        <footer className="main-footer">
            <div className="footer-content">
                <span className="footer-copyright">
                    {t.footerCopyright || '© 2026 SushiMania — The Original Taste of Myyrmäki'}
                </span>                <nav className="footer-links">
                    <Link to="/" className="footer-link">Privacy Policy</Link>
                    <a href="" target="_blank" rel="noopener noreferrer" className="footer-link">Instagram <img src="/ig_icon.png" alt="instagram" className="icon" />
                    </a>
                    <a href="" target="_blank" rel="noopener noreferrer" className="footer-link">Facebook <img src="/Facebook_icon.png" alt="facebook" className="icon" /></a>
                </nav>
            </div>
        </footer>
    );
};

export default Footer;
