import { createContext, useState, useContext } from 'react';

const translations = {
    EN: {
        menu: 'Menu',
        cart: 'Cart',
        profile: 'Profile',
        login: 'Log In',
        logout: 'Log Out',
        welcome: 'Welcome to our Sushi Mania',
        startOrder: 'Start to order',
        openingHours: 'Opening Hours',
        monFri: 'Mon - Fri: 11.00 - 21.00',
        satSun: 'Sat - Sun: 12.00 - 22.00',
        location: 'Our location',
        address: 'Address',
        lunchSpecial: 'Lunch Special',
        specialsText: 'Here Specials',
        dealsText: 'deals',
        privacy: 'Privacy Policy',
        photo: 'Photo'
    },
    FI: {
        menu: 'Ruokalista',
        cart: 'Ostoskori',
        profile: 'Profiili',
        login: 'Kirjaudu sisään',
        logout: 'Kirjaudu ulos',
        welcome: 'Tervetuloa Sushi Maniaan',
        startOrder: 'Aloita tilaus',
        openingHours: 'Aukioloajat',
        monFri: 'Ma - Pe: 11.00 - 21.00',
        satSun: 'La - Su: 12.00 - 22.00',
        location: 'Sijaintimme',
        address: 'Osoite',
        lunchSpecial: 'Lounastarjous',
        specialsText: 'Päivän erikoiset',
        dealsText: 'tarjoukset',
        privacy: 'Tietosuojakäytäntö',
        photo: 'Kuva'
    }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState('EN');
    const t = translations[lang];

    return (
        <LanguageContext.Provider value={{ lang, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
