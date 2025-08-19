import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { cartAPI } from '../services/api';

// Cart item structure
// {
//   id: string,
//   name: string,
//   price: number,
//   image: string,
//   quantity: number,
//   category: string,
//   material?: string,
//   size?: string
// }

const CartContext = createContext();

// Cart reducer actions
const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  LOAD_CART: 'LOAD_CART'
};

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM:
      const existingItem = state.items.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + (action.payload.quantity || 1) }
              : item
          )
        };
      } else {
        return {
          ...state,
          items: [...state.items, { ...action.payload, quantity: action.payload.quantity || 1 }]
        };
      }

    case CART_ACTIONS.REMOVE_ITEM:
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload)
      };

    case CART_ACTIONS.UPDATE_QUANTITY:
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: Math.max(1, action.payload.quantity) }
            : item
        )
      };

    case CART_ACTIONS.CLEAR_CART:
      return {
        ...state,
        items: []
      };

    case CART_ACTIONS.LOAD_CART:
      return {
        ...state,
        items: action.payload || []
      };

    default:
      return state;
  }
};

// Cart provider component
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: []
  });
  const { isAuthenticated } = useAuth();
  const [cartLoaded, setCartLoaded] = useState(false);

  // Load cart from backend after login
  useEffect(() => {
    if (isAuthenticated) {
      // Add small delay to ensure token is properly set in localStorage
      setTimeout(() => {
        const token = localStorage.getItem('token');
        if (token) {
          cartAPI.getCart().then(items => {
            dispatch({ type: CART_ACTIONS.LOAD_CART, payload: items });
            setCartLoaded(true);
          }).catch((error) => {
            console.log('Cart load failed:', error);
            // Fallback to localStorage if backend fails
            const savedCart = localStorage.getItem('cart');
            if (savedCart) {
              try {
                const cartItems = JSON.parse(savedCart);
                dispatch({ type: CART_ACTIONS.LOAD_CART, payload: cartItems });
              } catch (parseError) {
                console.log('Failed to parse saved cart:', parseError);
              }
            }
            setCartLoaded(true);
          });
        } else {
          setCartLoaded(true);
        }
      }, 100);
    } else {
      setCartLoaded(true);
    }
  }, [isAuthenticated]);

  // Save cart to backend whenever it changes (if logged in and cart has been loaded)
  useEffect(() => {
    if (isAuthenticated && cartLoaded && state.items.length > 0) {
      // Save to backend with localStorage fallback
      cartAPI.saveCart(state.items).catch((error) => {
        console.log('Cart save to backend failed, saving to localStorage:', error);
        localStorage.setItem('cart', JSON.stringify(state.items));
      });
    } else if (isAuthenticated && cartLoaded) {
      // Always save to localStorage as backup
      localStorage.setItem('cart', JSON.stringify(state.items));
    }
  }, [state.items, isAuthenticated, cartLoaded]);

  // Add item to cart
  const addToCart = (item) => {
    dispatch({ type: CART_ACTIONS.ADD_ITEM, payload: item });
  };

  // Remove item from cart
  const removeFromCart = (itemId) => {
    dispatch({ type: CART_ACTIONS.REMOVE_ITEM, payload: itemId });
  };

  // Update item quantity
  const updateQuantity = (itemId, quantity) => {
    dispatch({ type: CART_ACTIONS.UPDATE_QUANTITY, payload: { id: itemId, quantity } });
  };

  // Clear entire cart
  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  // Calculate total number of items
  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0);
  };

  // Calculate total price
  const getTotalPrice = () => {
    return state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Check if item is in cart
  const isInCart = (itemId) => {
    return state.items.some(item => item.id === itemId);
  };

  // Get item quantity in cart
  const getItemQuantity = (itemId) => {
    const item = state.items.find(item => item.id === itemId);
    return item ? item.quantity : 0;
  };

  const value = {
    items: state.items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    isInCart,
    getItemQuantity
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}; 