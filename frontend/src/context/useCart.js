import { useContext } from "react";
import CartContext from "./cart-context.js";

const useCart = () => useContext(CartContext);

export default useCart;
