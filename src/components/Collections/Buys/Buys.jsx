import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Buys.css';
import Footer from '../../Footer/Footer';
import AddToCartButton from '../../Cards/AddToCartButton';
import { productAPI } from '../../../services/api';
import { useCart } from '../../../context/CartContext';
import { motion } from 'framer-motion';
import ConfettiExplosion from 'react-confetti-explosion';

const Buys = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState('details');
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(2);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loadingRelated, setLoadingRelated] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showAddSuccess, setShowAddSuccess] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const productFromState = location.state?.product;

  const mainProduct = productFromState || {
    id: 'heart-gold-necklace-001',
    name: 'Heart Shape Gold Necklace Original',
    price: 18500,
    originalPrice: 28500,
    image: 'https://placehold.co/640x896',
    images: [
      'https://placehold.co/640x896?text=Image+1',
      'https://placehold.co/640x896?text=Image+2', 
      'https://placehold.co/640x896?text=Image+3',
      'https://placehold.co/640x896?text=Image+4'
    ],
    category: 'Necklaces',
    material: 'Gold',
    weight: '120 gram'
  };

  const sizes = ['14"', '16"', '18"', '20"', '22"', '22"-24'];

  // Fetch related products from the same category
  useEffect(() => {
    const fetchRelatedProducts = async () => {
      try {
        setLoadingRelated(true);
        const allProducts = await productAPI.getAllProducts();
        
        // Filter products by the same category, excluding the current product
        const related = allProducts.filter(product => 
          product.category === mainProduct.category && 
          product.id !== mainProduct.id
        );
        
        // Limit to 6 products
        setRelatedProducts(related.slice(0, 6));
      } catch (error) {
        console.error('Error fetching related products:', error);
        setRelatedProducts([]);
      } finally {
        setLoadingRelated(false);
      }
    };

    if (mainProduct.category) {
      fetchRelatedProducts();
    }
  }, [mainProduct.category, mainProduct.id]);

  const handleBuyNow = () => {
    // Add product to cart with quantity
    addToCart({
      ...mainProduct,
      image: mainProduct.image || (Array.isArray(mainProduct.images) && mainProduct.images.length > 0 ? mainProduct.images[0] : undefined),
      quantity: quantity
    });
    // Navigate to checkout
    navigate('/checkout');
  };

  const handleAddToCart = async () => {
    if (isAddingToCart) return;
    setIsAddingToCart(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      addToCart({
        ...mainProduct,
        image: mainProduct.image || (Array.isArray(mainProduct.images) && mainProduct.images.length > 0 ? mainProduct.images[0] : undefined),
        quantity: quantity
      });
      setShowAddSuccess(true);
      setConfettiKey(prev => prev + 1);
      setTimeout(() => {
        setShowAddSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Error adding item to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  // Quantity handlers
  const handleQuantityIncrement = () => {
    setQuantity(prev => prev + 1);
  };

  const handleQuantityDecrement = () => {
    setQuantity(prev => Math.max(1, prev - 1));
  };

  const handleQuantityInput = (e) => {
    const val = parseInt(e.target.value);
    setQuantity(isNaN(val) || val < 1 ? 1 : val);
  };

  // Calculate total price based on quantity
  const totalPrice = mainProduct.price * quantity;
  const totalOriginalPrice = (mainProduct.originalPrice || mainProduct.price) * quantity;

  // Get product images array, fallback to single image if no images array
  const productImages = mainProduct.images || [mainProduct.image];

  // Handle related product click
  const handleRelatedProductClick = (product) => {
    navigate('/buys', { state: { product } });
  };

  // Product card component for related products
  const RelatedProductCard = ({ product }) => {
    const productImage = product.images && product.images.length > 0 ? product.images[0] : product.image;
    
    return (
      <div className="relatedProductCard" onClick={() => handleRelatedProductClick(product)}>
        <div className="relatedProductImage">
          <img src={productImage} alt={product.title || product.name} />
        </div>
        <div className="relatedProductInfo">
          <h3 className="relatedProductTitle">{product.title || product.name}</h3>
          <div className="relatedProductPrice">₹{Number(product.price).toLocaleString()}</div>
          <div className="relatedProductCategory">{product.category}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="buysContainer">
      {/* Main Content Area */}
      <div className="mainContent">
        {/* Breadcrumb Section */}
        <div className="breadcrumbSection">
          <div className="breadcrumbText">
            Collections / {mainProduct.category || 'Women'} / {mainProduct.name}
          </div>
        </div>

        {/* Product Section */}
      <div className="productSection">
        <div className="productImage">
          <img
              src={productImages[selectedImage]}
            alt={mainProduct.name}
          />
            {/* Navigation Arrows */}
            {productImages.length > 1 && (
              <>
                <button 
                  className="imageNavButton imageNavLeft"
                  onClick={() => setSelectedImage(selectedImage === 0 ? productImages.length - 1 : selectedImage - 1)}
                >
                  <span className="navArrow">‹</span>
                </button>
                <button 
                  className="imageNavButton imageNavRight"
                  onClick={() => setSelectedImage(selectedImage === productImages.length - 1 ? 0 : selectedImage + 1)}
                >
                  <span className="navArrow">›</span>
                </button>
                {/* Image Counter */}
                <div className="imageCounter">
                  {selectedImage + 1} / {productImages.length}
                </div>
              </>
            )}
        </div>
          <div className="productDetailsPanel">
        <div className="detailsContentWrapper">
          <div className="productInfoBlock">
            <div className="productInfoHeader">
              <div className="productInfoTitleRow">
                    <div className="productTitle">{mainProduct.title || mainProduct.name}</div>
              </div>
              <div className="productInfoWeightRow">
                    <div className="productWeight">
                      <span className="productWeight">Weight:</span>
                      <span className="productWeightValue"> {mainProduct.weight || 'N/A'}</span>
                    </div>
              </div>
              <div className="productRatings">
                <div className="productRatingsInner">
                  <div className="productRatingsIcon" />
                  <div className="productRatingsText">5 Ratings</div>
                </div>
                <div className="productReviewsText"> 25 Reviews</div>
              </div>
            </div>

                <div className="productImageThumbnails">
                  <div className="imageThumbnailsLabel">Product Images</div>
                  <div className="imageThumbnailsContainer">
                    {productImages.map((image, idx) => (
                      <div key={idx} className="imageThumbnail" onClick={() => setSelectedImage(idx)}>
                        <div className={`thumbnailImage${idx === selectedImage ? ' selected' : ''}`}>
                          <img className="thumbnailImgTag" src={image} alt={`${mainProduct.name} - Image ${idx + 1}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sizesBlock">
              <div className="sizesLabel">Sizes</div>
              <div className="sizesOptions">
                    {sizes.map((size, idx) => (
                      <div key={size} className={`sizeOption${idx === selectedSize ? ' selected' : ''}`} onClick={() => setSelectedSize(idx)}>
                    <span className="sizeText">{size}</span>
                    <span className="sizeCheckbox">
                          <span className={`sizeCheckboxInner${idx === selectedSize ? ' selected' : ''}`} />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="quantitySection">
                  <div className="quantityContainer">
              <div className="quantityLabel">Quantity</div>
                    <div className="quantityValue">
                      <button className="quantityButton" onClick={handleQuantityDecrement}>-</button>
                      <input
                        type="text"
                        value={quantity}
                        onChange={handleQuantityInput}
                        className="quantityInput"
                      />
                      <button className="quantityButton" onClick={handleQuantityIncrement}>+</button>
                    </div>
                  </div>
            </div>
          </div>

          <div className="priceSection">
                <div className="priceRow">
                  <div className="originalPrice">₹{totalOriginalPrice.toLocaleString()}</div>
            <div className="currentPrice">
                    <div className="currentPriceText">₹{totalPrice.toLocaleString()}</div>
            </div>
            </div>
            <div className="deliverySection">
              <div className="deliveryTitle">Delivery</div>
                  <div className="deliveryText">Check if your area is available</div>
              <div className="pincodeSection">
                <input
                  type="text"
                  placeholder="Pincode"
                  className="pincodeInput"
                />
              </div>
            </div>
                <div className="actionButtons">
                  <motion.button 
                    className="addToCartBtn" 
                    onClick={handleAddToCart}
                    disabled={isAddingToCart}
                    whileTap={{ scale: 1.15 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                    style={{ position: 'relative' }}
                  >
                    <motion.span
                      className="addToCartIcon"
                      animate={showAddSuccess ? { scale: [1, 1.3, 0.9, 1.15, 1], rotate: [0, -10, 10, -5, 0] } : {}}
                      transition={showAddSuccess ? { duration: 0.7, type: 'tween' } : {}}
                      style={{ display: 'inline-block', marginRight: '8px' }}
                    >
                      {isAddingToCart ? '⏳' : showAddSuccess ? '✓' : '🛒'}
                    </motion.span>
                    <span className="addToCartBtnText">
                      {isAddingToCart ? 'Adding...' : showAddSuccess ? 'Added!' : 'Add to Cart'}
                    </span>
                    {showAddSuccess && (
                      <span style={{ position: 'absolute', left: '50%', top: '0', transform: 'translateX(-50%)', pointerEvents: 'none', zIndex: 10 }}>
                        <ConfettiExplosion 
                          key={confettiKey} 
                          particleCount={40} 
                          duration={1800} 
                          force={0.6} 
                          width={220} 
                          height={160} 
                          colors={['#DBBA80', '#FFD700', '#F5E6D3', '#C9A86A', '#E5C07B', '#FFFBE9', '#BFA76A']} 
                        />
                      </span>
                    )}
                  </motion.button>
                  <button className="buyNowBtn" onClick={handleBuyNow}>
                    <span className="buyNowBtnText">Buy Now</span>
                  </button>
          </div>

              </div>

              <div className="productDetailsSection">
                <div className="detailsTabsHeader">
                  <div 
                    className={`detailsTabButton ${activeTab === 'details' ? 'active' : ''}`}
                onClick={() => setActiveTab('details')}
              >
                    <span className="detailsTabButtonText">Product Details</span>
              </div>
              <div
                    className={`detailsTabButton ${activeTab === 'description' ? 'active' : ''}`}
                onClick={() => setActiveTab('description')}
              >
                    <span className="detailsTabButtonText">Description</span>
                  </div>
                </div>
                <div className="detailsTabsContent">
                  {activeTab === 'details' ? (
                    <div className="detailsTabContent">
                      <div className="detailsDescriptionText">
                        {mainProduct.details || 'Product details not available.'}
                      </div>
                      <div className="detailsSpecsList">
                        {mainProduct.stones && (
                          <div className="detailsSpecsItem">
                            <div className="detailsSpecsLabel">Stone:</div>
                            <div className="detailsSpecsValue">{mainProduct.stones}</div>
                          </div>
                        )}
                        {mainProduct.plating && (
                          <div className="detailsSpecsItem">
                            <div className="detailsSpecsLabel">CLASP:</div>
                            <div className="detailsSpecsValue">{mainProduct.plating}</div>
                          </div>
                        )}
                        {mainProduct.size && (
                          <div className="detailsSpecsItem">
                            <div className="detailsSpecsLabel">SIZE</div>
                            <div className="detailsSpecsValue">{mainProduct.size}</div>
                          </div>
                        )}
                        {mainProduct.material && (
                          <div className="detailsSpecsItem">
                            <div className="detailsSpecsLabel">Material:</div>
                            <div className="detailsSpecsValue">{mainProduct.material}</div>
                          </div>
                        )}
                        {mainProduct.weight && (
                          <div className="detailsSpecsItem">
                            <div className="detailsSpecsLabel">Weight:</div>
                            <div className="detailsSpecsValue">{mainProduct.weight}</div>
                          </div>
                        )}
                        {mainProduct.category && (
                          <div className="detailsSpecsItem">
                            <div className="detailsSpecsLabel">Category:</div>
                            <div className="detailsSpecsValue">{mainProduct.category}</div>
                          </div>
                        )}
                        {mainProduct.variant_type && (
                          <div className="detailsSpecsItem">
                            <div className="detailsSpecsLabel">Variant:</div>
                            <div className="detailsSpecsValue">{mainProduct.variant_type}</div>
                    </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="descriptionTabContent">
                      <div className="descriptionText">
                        {mainProduct.description || 'Product description not available.'}
                      </div>
                    </div>
                  )}
                  </div>
                </div>
            </div>
          </div>
        </div>

      {/* People Also Liked Section */}
      <div className="peopleAlsoLikedSection">
          <div className="peopleAlsoLikedHeading">People Also Liked</div>
        <div className="peopleAlsoLikedGridWrapper">
          <div className="peopleAlsoLikedGrid">
              {loadingRelated ? (
                // Loading state
                Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="relatedProductCard loading">
                    <div className="relatedProductImage">
                      <div className="loadingSkeleton"></div>
                    </div>
                    <div className="relatedProductInfo">
                      <div className="loadingSkeleton" style={{ height: '20px', width: '80%' }}></div>
                      <div className="loadingSkeleton" style={{ height: '24px', width: '60%' }}></div>
                      <div className="loadingSkeleton" style={{ height: '16px', width: '40%' }}></div>
                    </div>
                </div>
                ))
              ) : relatedProducts.length > 0 ? (
                // Show related products
                relatedProducts.map((product) => (
                  <RelatedProductCard key={product.id} product={product} />
                ))
              ) : (
                // No related products found
                <div className="noRelatedProducts">
                  <p>No related products found in this category.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Buys;
