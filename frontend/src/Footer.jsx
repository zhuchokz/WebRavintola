import { Link } from 'react-router-dom';
import './css/Footer.css';

const Footer = () => {
    return (
        <footer className="main-footer">
            <div className="footer-content">
                <span className="footer-copyright">© SushiMania Restaurant</span>
                <nav className="footer-links">
                    <Link to="/" className="footer-link">Privacy Policy</Link>
                    <a href="" target="_blank" rel="noopener noreferrer" className="footer-link">Instagram</a>
                    <a href="" target="_blank" rel="noopener noreferrer" className="footer-link">Facebook</a>
                </nav>
            </div>
        </footer>
    );
};

export default Footer;
