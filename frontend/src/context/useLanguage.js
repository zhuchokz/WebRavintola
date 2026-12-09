import { createContext, useContext } from 'react';

/**
 * React context for UI language (`EN` | `FI`) and the active translation map `t`.
 * @type {Object}
 */
export const LanguageContext = createContext();

/**
 * Access language state from {@link LanguageProvider}.
 * @returns {{lang: string, setLang: function(string): void, t: object}}
 */
export const useLanguage = () => useContext(LanguageContext);
