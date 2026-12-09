import { createContext } from "react";

/**
 * React context for the shopping cart.
 * Value shape is provided by {@link CartProvider}:
 * `{ cartItems, addToCart, updateQuantity, removeItem, clearCart, totalCount }`.
 * @type {import('react').Context<object|null>}
 */
const CartContext = createContext(null);

export default CartContext;
