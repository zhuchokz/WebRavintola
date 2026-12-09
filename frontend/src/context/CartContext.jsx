import { useEffect, useState } from "react";
import CartContext from "./cart-context.js";

/** `localStorage` key for persisted cart lines. */
const STORAGE_KEY = "sushimania_cart";

/**
 * Read cart lines from `localStorage`, or an empty array if missing/invalid.
 * @returns {object[]}
 */
const readSavedCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Provides cart state persisted in `localStorage`.
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 * @returns {import('react').ReactElement}
 */
export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readSavedCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  /**
   * Add a menu item (or increase quantity if already in the cart).
   * @param {object} item Menu item fields (`id`, `name`, `price`, …)
   * @param {number} [quantity=1]
   * @param {number|null} [effectivePrice=null] Override unit price (e.g. deal price)
   * @returns {void}
   */
  const addToCart = (item, quantity = 1, effectivePrice = null) => {
    const unitPrice =
      effectivePrice !== null ? Number(effectivePrice) : Number(item.price);

    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                quantity: entry.quantity + quantity,
                price: unitPrice,
              }
            : entry,
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          name_fi: item.name_fi || null,
          description: item.description || "",
          description_fi: item.description_fi || "",
          price: unitPrice,
          image_url: item.image_url || null,
          quantity,
        },
      ];
    });
  };

  /**
   * Change quantity by `delta` (minimum 1).
   * @param {number|string} id Menu item id
   * @param {number} delta Positive or negative step
   * @returns {void}
   */
  const updateQuantity = (id, delta) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item,
      ),
    );
  };

  /**
   * Remove a line from the cart.
   * @param {number|string} id Menu item id
   * @returns {void}
   */
  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  /**
   * Empty the cart.
   * @returns {void}
   */
  const clearCart = () => {
    setCartItems([]);
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        totalCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
