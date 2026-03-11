import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaTrash, FaArrowLeft, FaRupeeSign } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import '../Styles/Cart.css';

function Cart({ cart, removeFromCart, updateQuantity }) {
  const navigate = useNavigate();

  const totalMRP = cart.reduce((t, item) => t + ((item.mrp || item.price) * item.quantity), 0);
  const totalAmount = cart.reduce((t, item) => t + (item.price * item.quantity), 0);
  const totalSavings = totalMRP - totalAmount;

  const handleRemove = (index) => {
    removeFromCart(index);
    toast.success('Item removed from cart');
  };

  return (
    <div className="cart-page">

      {/* Back Button */}
      <button className="back-home-btn" onClick={() => navigate('/')} style={{marginBottom:'20px'}}>
        <FaArrowLeft style={{marginRight:'6px'}} /> Continue Shopping
      </button>

      <h2>
        Shopping Cart
        {cart.length > 0 && <span>{cart.length} {cart.length === 1 ? 'item' : 'items'}</span>}
      </h2>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">
            <FaShoppingCart />
          </div>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything yet. Start shopping!</p>
          <button className="browse-btn" onClick={() => navigate('/')}>
            Browse Products
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Items List */}
          <div className="cart-items-list">
            {cart.map((item, index) => (
              <div key={index} className="cart-item-card">
                {/* Product Image */}
                <img
                  className="cart-item-img"
                  src={(item.images && item.images.length > 0) ? item.images[0] : (item.image || "https://placehold.co/400")}
                  alt={item.name}
                  onClick={() => navigate(`/product/${item._id}`)}
                  onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/400"; }}
                />

                {/* Item Details */}
                <div className="cart-item-body">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-meta">{item.size}</div>
                  <div className="cart-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>

                  {/* Qty Controls */}
                  <div className="qty-controls">
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(item._id, -1)}
                      disabled={item.quantity <= 1}
                    >−</button>
                    <span className="qty-value">{item.quantity}</span>
                    <button className="qty-btn" onClick={() => updateQuantity(item._id, 1)}>+</button>
                  </div>
                </div>

                {/* Remove */}
                <button className="remove-btn" onClick={() => handleRemove(index)}>
                  <FaTrash size={11} /> Remove
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="order-summary-box">
            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Subtotal ({cart.reduce((t,i) => t + i.quantity, 0)} items)</span>
              <span>₹{totalMRP.toLocaleString()}</span>
            </div>
            <div className="summary-row discount">
              <span>Discount</span>
              <span>− ₹{totalSavings.toLocaleString()}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span style={{color:'#22C55E', fontWeight:700}}>Free</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>₹{totalAmount.toLocaleString()}</span>
            </div>

            <button className="checkout-btn" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </button>
            <button className="continue-btn" onClick={() => navigate('/')}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;