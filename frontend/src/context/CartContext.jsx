import { useEffect, useState } from "react";
import CartContext from "./cart-context.js";

const STORAGE_KEY = "sushimania_cart";

const readSavedCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readSavedCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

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

  const updateQuantity = (id, delta) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item,
      ),
    );
  };

  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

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
