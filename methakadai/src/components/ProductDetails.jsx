import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import * as api from '../api/client';
import '../Styles/ProductDetails.css';

const ProductDetails = ({ addToCart, addToWishlist }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState('');
  const [error, setError] = useState(false);
  const [selectedThickness, setSelectedThickness] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getProduct(id)
      .then((res) => {
        if (!active) return;
        setError(false);
        setProduct(res);
        if (res.images?.length > 0) setMainImage(res.images[0]);
        else if (res.image) setMainImage(res.image);
        else setMainImage('https://placehold.co/400');

        if (res.thicknessOptions && res.thicknessOptions.length > 0) {
          setSelectedThickness(res.thicknessOptions[0]);
        } else {
          setSelectedThickness(null);
        }
      })
      .catch(() => {
        if (!active) return;
        setProduct(null);
        setError(true);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;

    if (product.thicknessOptions?.length > 0 && !selectedThickness) {
      toast.error('Please select a thickness');
      return;
    }

    const finalPrice = selectedThickness ? selectedThickness.price : product.price;
    const finalMrp = selectedThickness ? selectedThickness.mrp : product.mrp;

    const productWithVariant = {
      ...product,
      price: finalPrice,
      mrp: finalMrp,
      selectedThickness,
    };
    addToCart(productWithVariant);
  };

  const handleWishlist = () => {
    if (!product) return;
    const item = selectedThickness
      ? { ...product, price: selectedThickness.price, mrp: selectedThickness.mrp, selectedThickness }
      : product;
    addToWishlist(item);
  };

  if (error) {
    return (
      <div className="error-container">
        <h2>Product Not Found</h2>
        <button onClick={() => navigate('/')}>Back Home</button>
      </div>
    );
  }
  if (!product) return <div className="loading-container">Loading...</div>;

  const currentSellingPrice = selectedThickness ? selectedThickness.price : Number(product.price);
  const currentMrp = selectedThickness ? selectedThickness.mrp : Number(product.mrp || product.price);
  const discount =
    currentMrp > currentSellingPrice ? Math.round(((currentMrp - currentSellingPrice) / currentMrp) * 100) : 0;
  const savings = currentMrp - currentSellingPrice;
  const thicknessOptions = product.thicknessOptions || [];

  return (
    <div className="product-details-container">
      <button
        onClick={() => navigate('/')}
        style={{
          gridColumn: '1 / -1',
          justifySelf: 'start',
          background: 'transparent',
          border: '1px solid var(--border, #ddd)',
          padding: '8px 16px',
          borderRadius: '30px',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '12px',
          fontWeight: 600,
        }}
      >
        <FaArrowLeft size={12} /> Back to Shop
      </button>

      {/* LEFT: IMAGES */}
      <div className="image-section">
        <div className="main-image-wrapper">
          <img
            src={mainImage}
            alt={product.name}
            className="main-image"
            onError={(e) => {
              e.target.src = 'https://placehold.co/400';
            }}
          />
        </div>
        <div className="thumbnail-container">
          {product.images?.map((img, index) => (
            <img
              key={index}
              src={img}
              onClick={() => setMainImage(img)}
              className={`thumbnail ${mainImage === img ? 'active' : ''}`}
              alt={`thumbnail-${index}`}
            />
          ))}
        </div>
      </div>

      {/* RIGHT: DETAILS */}
      <div className="details-section">
        <h1 className="product-title">{product.name}</h1>

        {/* Price Display */}
        <div className="price-container">
          {currentMrp > currentSellingPrice && (
            <span className="mrp-price">₹{currentMrp.toLocaleString()}</span>
          )}
          <span className="selling-price">₹{currentSellingPrice.toLocaleString()}</span>
          {discount > 0 && <span className="discount-badge">{discount}% OFF</span>}
        </div>

        {savings > 0 && <div className="savings-text">You save: ₹{savings.toLocaleString()}!</div>}

        {/* Thickness Selector */}
        {thicknessOptions.length > 0 && (
          <div className="thickness-section">
            <p className="thickness-label">Select Thickness:</p>
            <div className="thickness-options">
              {thicknessOptions.map((opt, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedThickness(opt)}
                  className={`thickness-btn ${selectedThickness?.name === opt.name ? 'selected' : ''}`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Product Info */}
        <div className="product-info">
          <p><strong>Category:</strong> {product.category || 'General'}</p>
          <p><strong>Size:</strong> {product.size}</p>
          {product.material && <p><strong>Material:</strong> {product.material}</p>}
          {product.warranty && <p><strong>Warranty:</strong> {product.warranty}</p>}
          {product.description && <p className="description-text">{product.description}</p>}
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button onClick={handleAddToCart} className="btn-add-cart">ADD TO CART</button>
          <button onClick={handleWishlist} className="btn-wishlist">WISHLIST</button>
        </div>

        <div className="product-features">
          <p>✓ Free Delivery available</p>
          <p>✓ 7 Days Return Policy applies to defective products — contact support for details</p>
          <p>✓ Cash on Delivery available</p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
