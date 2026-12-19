import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { FaShoppingCart, FaHeart, FaUser, FaBoxOpen, FaPowerOff } from 'react-icons/fa';
import '../Styles/Navbar.css'; 
import logo from '../assets/weblogo.jpeg';

function Navbar({ cartCount, wishlistCount, setShowLogin, currentUser, currentUserRole, handleLogout, userAvatar }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleProtectedNavigation = (path) => {
    if (currentUser) {
        navigate(path);
        setIsMenuOpen(false);
    } else {
        toast.error("Please log in to access this page");
        setShowLogin(true);
        setIsMenuOpen(false);
    }
  };

  const handleNavigation = (path) => {
      navigate(path);
      setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      
      <div className="logo-container" onClick={() => navigate('/')}>
        <img className='web-logo' src={logo} alt="MethaKadai Logo" />
        <div className="logo">MethaKadai</div>
      </div>
      
      {/* DESKTOP MENU */}
      <div className="nav-actions desktop-menu">
        
        <div className="cart-icon" onClick={() => handleNavigation('/')}>
            <span>Home</span>
        </div>

        <div className="cart-icon" onClick={() => handleNavigation('/about')}>
            <span>About Us</span>
        </div>

        <div className="cart-icon" onClick={() => handleNavigation('/sleep-guide')}>
            <span>Sleep Guide</span>
        </div>

        <div className="wishlist-icon" onClick={() => handleProtectedNavigation('/wishlist')}>
            <FaHeart style={{fontSize: '1rem'}} />
            <span>Wishlist</span>
            {wishlistCount > 0 && <span className="badge">{wishlistCount}</span>}
        </div>
    
        <div className="cart-icon" onClick={() => handleProtectedNavigation('/cart')}>
          <FaShoppingCart style={{fontSize: '1rem'}} />
          <span>Cart</span>
          {cartCount > 0 && <span className="badge">{cartCount}</span>}
        </div>

        {currentUser && (
            <button 
                className="orders-btn" 
                onClick={() => navigate('/myorders')}
                title="View My Orders"
            >
                <FaBoxOpen style={{marginRight: '5px'}} />
                My Orders
            </button>
        )}

        {currentUserRole === 'admin' && (
            <button 
                className="orders-btn" 
                onClick={() => navigate('/admin')}
                title="Open Admin Dashboard"
            >
                Admin
            </button>
        )}

        {currentUser ? (
            <div className="user-section">
              <button className="logout-btn-small" onClick={handleLogout} title="Logout">
                  <FaPowerOff />
              </button>
              <div className="nav-avatar" onClick={() => navigate('/profile')} title="Go to Profile">
                  {userAvatar ? (
                      <img src={userAvatar} alt={currentUser} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                  ) : (
                      currentUser.charAt(0).toUpperCase()
                  )}
              </div>
            </div>
        ) : (
            <button className="login-btn" onClick={() => setShowLogin(true)}>Login</button>
        )}
      </div>

      {/* HAMBURGER */}
      <div className="hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
        {isMenuOpen ? "✕" : "☰"} 
      </div>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <div className="mobile-menu">
            <div className="mobile-item" onClick={() => handleNavigation('/')}>
                Home
            </div>

            <div className="mobile-item" onClick={() => handleNavigation('/about')}>
                About Us
            </div>
            
            <div className="mobile-item" onClick={() => handleNavigation('/sleep-guide')}>
                Sleep Guide
            </div>

            <div className="mobile-item" onClick={() => handleProtectedNavigation('/wishlist')}>
                <FaHeart style={{marginRight:'8px', color:'var(--primary)'}} />
                Wishlist ({wishlistCount})
            </div>
            
            <div className="mobile-item" onClick={() => handleProtectedNavigation('/cart')}>
                <FaShoppingCart style={{marginRight:'8px', color:'var(--primary)'}} />
                Cart ({cartCount})
            </div>

            {currentUser && (
                <div className="mobile-item" onClick={() => handleNavigation('/myorders')}>
                    <FaBoxOpen style={{marginRight:'8px', color:'var(--primary)'}} />
                    Order History
                </div>
            )}

            {currentUser ? (
                <>
                    <div className="mobile-item" onClick={() => handleNavigation('/profile')}>
                        <FaUser style={{marginRight:'8px', color:'var(--primary)'}} />
                        Profile ({currentUser})
                    </div>
                    <div className="mobile-item logout-item" onClick={() => { handleLogout(); setIsMenuOpen(false); }}>
                        <FaPowerOff style={{marginRight:'8px'}} />
                        Logout
                    </div>
                </>
            ) : (
                <div className="mobile-item login-item" onClick={() => { setShowLogin(true); setIsMenuOpen(false); }}>
                    Login / Sign Up
                </div>
            )}
        </div>
      )}

    </nav>
  );
}

export default Navbar;