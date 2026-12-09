import { useContext } from "react";
import CartContext from "./cart-context.js";

/**
 * Access the shopping cart from {@link CartProvider}.
 * @returns {Object|null} Cart state and actions, or null outside the provider
 */
const useCart = () => useContext(CartContext);

export default useCart;
