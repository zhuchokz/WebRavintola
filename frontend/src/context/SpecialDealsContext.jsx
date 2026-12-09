import dealsData from '../data/deals.json';
import { useLanguage } from './useLanguage.js';
import { SpecialDealsContext } from './useSpecialDeals.js';

/**
 * Resolves today's deal from `deals.json` (holiday → Wednesday → default)
 * and exposes cart discount calculation for the UI.
 * Must sit under {@link LanguageProvider}.
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 * @returns {import('react').ReactElement}
 */
export const SpecialDealsProvider = ({ children }) => {
  const { lang } = useLanguage();
  const isFi = lang === 'FI';

  const now = new Date();
  const daysOrder = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  const todayKey = daysOrder[now.getDay()];
  const isWednesday = now.getDay() === 3;

  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const holidayKey = `${month}-${day}`;

  const holidayDeal = dealsData.holidays[holidayKey];

  const rawDeal = holidayDeal
    ? holidayDeal
    : isWednesday
    ? dealsData.wednesday
    : dealsData.default;

  const todayDeal = {
    ...rawDeal,
    isActive: rawDeal.discountPercent > 0,
    isHoliday: Boolean(holidayDeal),
    title: isFi ? rawDeal.title_fi : rawDeal.title_en,
    description: isFi ? rawDeal.description_fi : rawDeal.description_en,
  };

  /**
   * Pick the best cart discount: today's deal percent, or 10% when subtotal >= 30 €.
   * @param {Array<{price: number|string, quantity: number}>} cartItems
   * @returns {{amount: number, percent: number, label: string}}
   */
  const getCartDiscount = (cartItems) => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );

    if (subtotal <= 0) {
      return { amount: 0, percent: 0, label: '' };
    }

    const basePercent = subtotal >= 30 ? 10 : 0;
    const dealPercent = todayDeal.discountPercent || 0;

    if (dealPercent > 0 && dealPercent >= basePercent) {
      return {
        amount: Number(((subtotal * dealPercent) / 100).toFixed(2)),
        percent: dealPercent,
        label: `${todayDeal.title} • -${dealPercent}%`,
      };
    }

    if (basePercent > 0) {
      return {
        amount: Number(((subtotal * basePercent) / 100).toFixed(2)),
        percent: basePercent,
        label: isFi ? 'Yli 30 € tilaus • -10%' : 'Orders over 30 € • -10%',
      };
    }

    return { amount: 0, percent: 0, label: '' };
  };

  return (
    <SpecialDealsContext.Provider
      value={{
        todayKey,
        todayDeal,
        getCartDiscount,
      }}
    >
      {children}
    </SpecialDealsContext.Provider>
  );
};
