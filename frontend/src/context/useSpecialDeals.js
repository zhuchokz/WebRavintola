import { createContext, useContext } from 'react';

/**
 * React context for today's deal and cart discount helper.
 * @type {import('react').Context<{todayKey: string, todayDeal: object, getCartDiscount: function(object[]): object}|undefined>}
 */
export const SpecialDealsContext = createContext();

/**
 * Access special-deals state from {@link SpecialDealsProvider}.
 * @returns {{todayKey: string, todayDeal: object, getCartDiscount: function(object[]): object}}
 */
export const useSpecialDeals = () => useContext(SpecialDealsContext);
