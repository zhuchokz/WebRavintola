import { useContext } from "react";
import CartContext from "./cart-context.js";

/**
 * Access the shopping cart from {@link CartProvider}.
 * @returns {{
 *   cartItems: object[],
 *   addToCart: function(object, number=, number|null=): void,
 *   updateQuantity: function(number|string, number): void,
 *   removeItem: function(number|string): void,
 *   clearCart: function(): void,
 *   totalCount: number
 * }|null}
 */
const useCart = () => useContext(CartContext);

export default useCart;
