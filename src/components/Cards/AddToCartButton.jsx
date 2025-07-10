import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import './AddToCartButton.css';
import { motion } from 'framer-motion';
import ConfettiExplosion from 'react-confetti-explosion';

const AddToCartButton = ({ 
  item, 
  variant = 'primary', 
  size = 'medium',
  showQuantity = false,
  className = '',
  onAddSuccess = null 
}) => {
  const { addToCart, isInCart, getItemQuantity } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const handleAddToCart = async () => {
    if (isAdding) return;
    setIsAdding(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      addToCart(item);
      setShowSuccess(true);
      setConfettiKey(prev => prev + 1);
      setTimeout(() => {
        setShowSuccess(false);
      }, 2000);
      if (onAddSuccess) {
        onAddSuccess(item);
      }
    } catch (error) {
      console.error('Error adding item to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const isItemInCart = isInCart(item.id);
  const itemQuantity = getItemQuantity(item.id);

  const buttonClasses = [
    'add-to-cart-btn',
    `add-to-cart-btn--${variant}`,
    `add-to-cart-btn--${size}`,
    isAdding ? 'add-to-cart-btn--loading' : '',
    showSuccess ? 'add-to-cart-btn--success' : '',
    isItemInCart ? 'add-to-cart-btn--in-cart' : '',
    className
  ].filter(Boolean).join(' ');

  const getButtonText = () => {
    if (isAdding) return 'Adding...';
    if (showSuccess) return 'Added!';
    if (isItemInCart && showQuantity) return `In Cart (${itemQuantity})`;
    if (isItemInCart) return 'In Cart';
    return 'Add to Cart';
  };

  const getIcon = () => {
    if (isAdding) return '⏳';
    if (showSuccess) return '✓';
    if (isItemInCart) return '🛒';
    return '🛒';
  };

  const confettiColors = ['#DBBA80', '#FFD700', '#F5E6D3', '#C9A86A', '#E5C07B', '#FFFBE9', '#BFA76A'];

  return (
    <motion.button
      className={buttonClasses}
      onClick={handleAddToCart}
      disabled={isAdding}
      title={isItemInCart ? 'Item already in cart' : 'Add to cart'}
      whileTap={{ scale: 1.15 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
    >
      <motion.span
        className="add-to-cart-icon"
        animate={showSuccess ? { scale: [1, 1.3, 0.9, 1.15, 1], rotate: [0, -10, 10, -5, 0] } : {}}
        transition={showSuccess ? { duration: 0.7, type: 'tween' } : {}}
        style={{ display: 'inline-block' }}
      >
        {getIcon()}
      </motion.span>
      <span className="add-to-cart-text">{getButtonText()}</span>
      {isAdding && <div className="add-to-cart-spinner"></div>}
      {showSuccess && (
        <span style={{ position: 'absolute', left: '50%', top: '0', transform: 'translateX(-50%)', pointerEvents: 'none', zIndex: 10 }}>
          <ConfettiExplosion key={confettiKey} particleCount={40} duration={1800} force={0.6} width={220} height={160} colors={confettiColors} />
        </span>
      )}
    </motion.button>
  );
};

export default AddToCartButton; 