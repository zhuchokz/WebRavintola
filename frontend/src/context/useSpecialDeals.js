import { createContext, useContext } from 'react';

export const SpecialDealsContext = createContext();

export const useSpecialDeals = () => useContext(SpecialDealsContext);
