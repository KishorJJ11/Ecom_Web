import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHeart, FaShoppingCart, FaTrash, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import '../Styles/Wishlist.css';

function Wishlist({ wishlist, addToCart, removeFromWishlist }) {
  const navigate = useNavigate();

  const handleMoveToCart = (product) => {
    addToCart(product);
    removeFromWishlist(product._id);
    toast.success('Moved to cart!');
  };

  const handleRemove = (id) => {
    removeFromWishlist(id);
    toast.success('Removed from wishlist');
  };

  return (
    <div className="wishlist-page">

      {/* Back Button */}
      <button className="back-home-btn" onClick={() => navigate('/')} style={{marginBottom:'20px'}}>
        <FaArrowLeft style={{marginRight:'6px'}} /> Continue Shopping
      </button>

      {wishlist.length === 0 ? (
        <div className="empty-wishlist">
          <div className="empty-wishlist-icon"><FaHeart /></div>
          <h3>Your wishlist is empty</h3>
          <p>Save your favourite mattresses here to shop them later.</p>
          <button className="browse-btn" onClick={() => navigate('/')}>
            Browse Collections
          </button>
        </div>
      ) : (
        <>
          <div className="wishlist-header">
            <h2>
              My Wishlist
              <span>{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}</span>
            </h2>
          </div>

          <div className="wishlist-grid">
            {wishlist.map((product) => {
              const sellingPrice = Number(product.price);
              const mrp = (product.mrp && Number(product.mrp) > sellingPrice) ? Number(product.mrp) : sellingPrice;
              const discount = mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;

              return (
                <div key={product._id} className="wishlist-card">

                  {/* Image with overlay */}
                  <div className="wishlist-img-wrapper" onClick={() => navigate(`/product/${product._id}`)}>
                    <img
                      src={(product.images && product.images.length > 0) ? product.images[0] : (product.image || "https://placehold.co/400")}
                      alt={product.name}
                      onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/400"; }}
                    />
                    <div className="wishlist-img-overlay">
                      <span className="wishlist-view-pill">
                        View Details <FaArrowRight size={9} />
                      </span>
                    </div>
                  </div>

                  {/* Floating Remove Button */}
                  <button
                    className="wishlist-remove-btn"
                    onClick={() => handleRemove(product._id)}
                    title="Remove from wishlist"
                  >
                    <FaTrash />
                  </button>

                  {/* Card Body */}
                  <div className="wishlist-card-body">
                    <div className="wishlist-card-name">{product.name}</div>
                    <div className="wishlist-card-size">{product.size}</div>

                    <div className="wishlist-price-row">
                      <span className="wishlist-price">₹{sellingPrice.toLocaleString()}</span>
                      {mrp > sellingPrice && (
                        <span className="wishlist-mrp">₹{mrp.toLocaleString()}</span>
                      )}
                      {discount > 0 && (
                        <span className="wishlist-discount-tag">{discount}% OFF</span>
                      )}
                    </div>

                    <button
                      className="wishlist-add-btn"
                      onClick={() => handleMoveToCart(product)}
                    >
                      <FaShoppingCart size={13} /> Move to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default Wishlist;