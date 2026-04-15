import { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error("Error loading cart:", error);
        localStorage.removeItem("cart");
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Add to cart
  const addToCart = (product, quantity = 1) => {
    // Check stock
    if (product.stockQuantity <= 0) {
      toast.error("Product is out of stock");
      return false;
    }

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);

      if (existingItem) {
        // Check if adding more would exceed stock
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > product.stockQuantity) {
          toast.error("Cannot exceed available stock");
          return prevCart;
        }

        toast.success("Cart updated");
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: newQuantity } : item,
        );
      } else {
        // Check if initial quantity exceeds stock
        if (quantity > product.stockQuantity) {
          toast.error("Cannot exceed available stock");
          return prevCart;
        }

        toast.success("Added to cart");
        return [
          ...prevCart,
          {
            id: product.id,
            name: product.name,
            // ✅ Use finalPrice if product has discount, otherwise use originalPrice
            price: product.hasDiscount
              ? product.finalPrice
              : product.originalPrice,
            originalPrice: product.originalPrice,
            hasDiscount: product.hasDiscount,
            discount: product.discount,
            image: product.proudctImg,
            stockQuantity: product.stockQuantity,
            quantity: quantity,
          },
        ];
      }
    });

    return true;
  };

  // Remove from cart
  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    toast.success("Removed from cart");
  };

  // Update quantity
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === productId) {
          // Check stock limit
          if (quantity > item.stockQuantity) {
            toast.error("Cannot exceed available stock");
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      }),
    );
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  // Get cart totals
  const getCartTotals = () => {
    const subtotal = cart.reduce(
      (total, item) => total + parseFloat(item.price) * item.quantity,
      0,
    );

    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

    return {
      subtotal: subtotal.toFixed(2),
      totalItems,
      itemCount: cart.length,
    };
  };

  // Check if product is in cart
  const isInCart = (productId) => {
    return cart.some((item) => item.id === productId);
  };

  // Get item quantity in cart
  const getItemQuantity = (productId) => {
    const item = cart.find((item) => item.id === productId);
    return item ? item.quantity : 0;
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotals,
    isInCart,
    getItemQuantity,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
