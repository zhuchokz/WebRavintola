import { NavLink } from 'react-router-dom';
import { useLanguage } from '../context/useLanguage.js';
import './MenuSectionSwitch.css';

const MenuSectionSwitch = () => {
    const { t } = useLanguage();

    return (
        <div className="menu-section-switch">
            <NavLink
                to="/menu"
                className={({ isActive }) => `section-switch-btn ${isActive ? 'active' : ''}`}
            >
                🍣 {t.sushi || 'Sushi'}
            </NavLink>
            <NavLink
                to="/drinks"
                className={({ isActive }) => `section-switch-btn ${isActive ? 'active' : ''}`}
            >
                🍵 {t.drinks || 'Drinks'}
            </NavLink>
        </div>
    );
};

export default MenuSectionSwitch;
