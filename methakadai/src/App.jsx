import { useEffect, useState, useCallback } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import {
  FaEye,
  FaEyeSlash,
  FaShoppingCart,
  FaHeart,
  FaTruck,
  FaShieldAlt,
  FaStar,
  FaCheckCircle,
  FaArrowRight,
} from 'react-icons/fa';

import * as api from './api/client';
import Navbar from './components/Navbar';
import Cart from './components/Cart';
import Wishlist from './components/Wishlist';
import Checkout from './components/Checkout';
import ProductDetails from './components/ProductDetails';
import Profile from './components/Profile';
import MyOrders from './components/MyOrders';
import AdminOrders from './components/AdminOrders';
import Footer from './components/Footer';
import About from './components/About';
import SleepGuide from './components/SleepGuide';
import './Styles/Skeleton.css';
import './App.css';

const CART_KEY = 'methaCart';
const WISHLIST_KEY = 'methaWishlist';

const getItemKey = (item) => `${item._id}::${item.selectedThickness?.name || 'default'}`;

const ProductCard = ({ p, navigate, addToWishlist, addToCart }) => {
  const [imgIdx, setImgIdx] = useState(0);
  const sellingPrice = Number(p.price);
  const mrp = p.mrp && Number(p.mrp) > sellingPrice ? Number(p.mrp) : sellingPrice;
  const discount = mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
  const hasMultiple = p.images && p.images.length > 1;

  return (
    <div className="product-card">
      <div className="card-image-wrapper" style={{ position: 'relative' }}>
        <img
          src={(p.images && p.images[imgIdx]) || p.image || 'https://placehold.co/400'}
          alt={p.name}
          onClick={() => navigate(`/product/${p._id}`)}
          onError={(e) => {
            e.target.src = 'https://placehold.co/400';
          }}
        />

        {hasMultiple && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0 5px',
              transform: 'translateY(-50%)',
              zIndex: 2,
            }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setImgIdx((prev) => (prev === 0 ? p.images.length - 1 : prev - 1));
              }}
              style={{
                background: 'rgba(255,255,255,0.8)',
                border: 'none',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
              }}
            >
              ‹
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setImgIdx((prev) => (prev === p.images.length - 1 ? 0 : prev + 1));
              }}
              style={{
                background: 'rgba(255,255,255,0.8)',
                border: 'none',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
              }}
            >
              ›
            </button>
          </div>
        )}

        {hasMultiple && (
          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              left: 0,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              gap: '4px',
              zIndex: 2,
            }}
          >
            {p.images.map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: imgIdx === idx ? 'var(--primary)' : 'rgba(255,255,255,0.6)',
                }}
              ></div>
            ))}
          </div>
        )}

        {discount > 0 && <span className="discount-badge">{discount}% OFF</span>}

        <div className="card-image-overlay" onClick={() => navigate(`/product/${p._id}`)}>
          <span className="view-details-pill">
            View Details <FaArrowRight size={10} />
          </span>
        </div>
      </div>

      <button className="card-wishlist-btn" onClick={() => addToWishlist(p)} title="Add to Wishlist">
        <FaHeart />
      </button>

      <div className="card-details">
        <h3>{p.name}</h3>
        <p>{p.size}</p>
        <div className="actions-row">
          <div className="price-block">
            {mrp > sellingPrice && <span className="price-mrp">₹{mrp.toLocaleString()}</span>}
            <span className="price">₹{sellingPrice.toLocaleString()}</span>
          </div>
          <button className="cart-btn" onClick={() => addToCart(p)}>
            <FaShoppingCart style={{ marginRight: '5px' }} /> Add
          </button>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Auth States
  const [showLogin, setShowLogin] = useState(false);
  const [authView, setAuthView] = useState('login'); // 'login' | 'signup' | 'forgot_email' | 'forgot_reset'
  const [showPassword, setShowPassword] = useState(false);
  const [otpRequired, setOtpRequired] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);

  const initialSession = api.getStoredSession();
  const [currentUser, setCurrentUser] = useState(initialSession?.user?.username || null);
  const [currentUserRole, setCurrentUserRole] = useState(initialSession?.user?.role || 'user');
  const [userAvatar, setUserAvatar] = useState(initialSession?.user?.profilePic || null);

  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const loadProducts = useCallback(() => {
    setLoading(true);
    api
      .getProducts()
      .then((res) => {
        setProducts(Array.isArray(res) ? res : []);
      })
      .catch((err) => {
        toast.error(api.getErrorMessage(err, 'Could not load products from server.'));
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadProducts();
    api
      .getAuthConfig()
      .then((cfg) => setOtpRequired(Boolean(cfg?.otpRequired)))
      .catch(() => setOtpRequired(false));
  }, [loadProducts]);

  // Verify stored JWT session on startup
  useEffect(() => {
    const session = api.getStoredSession();
    if (!session) return;
    api
      .getMe()
      .then((user) => {
        setCurrentUser(user.username);
        setCurrentUserRole(user.role || 'user');
        setUserAvatar(user.profilePic || null);
        api.saveSession(session.token, user);
      })
      .catch(() => {
        api.clearSession();
        setCurrentUser(null);
        setCurrentUserRole('user');
        setUserAvatar(null);
      });
  }, []);

  useEffect(() => {
    if (!showLogin) {
      setAuthView('login');
      setUsername('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setOtp('');
      setIsOtpSent(false);
    }
  }, [showLogin]);

  const getCategories = () => [
    'All',
    ...new Set(products.map((p) => p.category || 'General').filter((cat) => cat !== 'General')),
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategory === 'All' || (p.category || 'General') === selectedCategory;
    const term = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !term ||
      p.name?.toLowerCase().includes(term) ||
      p.material?.toLowerCase().includes(term) ||
      p.category?.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  const addToCart = (p) => {
    if (!currentUser) {
      toast.error('Please log in to add items to your cart');
      setShowLogin(true);
      return;
    }
    const key = getItemKey(p);
    const exist = cart.find((i) => getItemKey(i) === key);
    if (exist) {
      setCart(cart.map((i) => (getItemKey(i) === key ? { ...i, quantity: i.quantity + 1 } : i)));
      toast.success('Updated quantity');
    } else {
      setCart([...cart, { ...p, quantity: 1 }]);
      toast.success('Added to Cart');
    }
  };

  const updateQuantity = (itemKey, amt) =>
    setCart(
      cart.map((i) => (getItemKey(i) === itemKey ? { ...i, quantity: Math.max(1, i.quantity + amt) } : i))
    );

  const removeFromCart = (itemKey) => setCart(cart.filter((i) => getItemKey(i) !== itemKey));
  const clearCart = () => setCart([]);

  const addToWishlist = (p) => {
    if (!currentUser) {
      toast.error('Please log in to use Wishlist');
      setShowLogin(true);
      return;
    }
    if (!wishlist.find((i) => i._id === p._id)) {
      setWishlist([...wishlist, p]);
      toast.success('Added to Wishlist');
    } else {
      toast('Already in Wishlist');
    }
  };

  const removeFromWishlist = (id) => setWishlist(wishlist.filter((i) => i._id !== id));

  const handleLogout = () => {
    api.clearSession();
    setCurrentUser(null);
    setCurrentUserRole('user');
    setUserAvatar(null);
    toast.success('Logged out');
    navigate('/');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (authView === 'login') {
        const res = await api.login(email, password);
        toast.success('Login Successful');
        setCurrentUser(res.user.username);
        setCurrentUserRole(res.user.role || 'user');
        setUserAvatar(res.user.profilePic || null);
        setShowLogin(false);
      } else if (authView === 'signup') {
        if (otpRequired && !isOtpSent) {
          await api.sendSignupOtp(email);
          setIsOtpSent(true);
          toast.success('Verification OTP sent to your email.');
        } else {
          if (password.length < 6) {
            toast.error('Password must be at least 6 characters.');
            return;
          }
          if (password !== confirmPassword) {
            toast.error('Passwords do not match.');
            return;
          }
          const res = await api.signup(username, email, password, otp);
          toast.success('Account created!');
          setCurrentUser(res.user.username);
          setCurrentUserRole(res.user.role || 'user');
          setUserAvatar(res.user.profilePic || null);
          setShowLogin(false);
        }
      } else if (authView === 'forgot_email') {
        await api.sendForgotOtp(email);
        setAuthView('forgot_reset');
        setIsOtpSent(true);
        toast.success('Password reset OTP sent to your email.');
      } else if (authView === 'forgot_reset') {
        if (password.length < 6) {
          toast.error('Password must be at least 6 characters.');
          return;
        }
        if (password !== confirmPassword) {
          toast.error('Passwords do not match.');
          return;
        }
        await api.resetPassword(email, password, otp);
        toast.success('Password reset successful. Please log in.');
        setAuthView('login');
        setPassword('');
        setConfirmPassword('');
        setOtp('');
      }
    } catch (error) {
      toast.error(api.getErrorMessage(error, 'Authentication failed.'));
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      <Toaster position="bottom-center" />

      <Navbar
        cartCount={cart.length}
        wishlistCount={wishlist.length}
        setShowLogin={setShowLogin}
        currentUser={currentUser}
        currentUserRole={currentUserRole}
        handleLogout={handleLogout}
        userAvatar={userAvatar}
      />

      {/* LOGIN / SIGNUP / FORGOT POPUP */}
      {showLogin && (
        <div className="login-overlay" onClick={() => setShowLogin(false)}>
          <div className="login-box" onClick={(e) => e.stopPropagation()}>
            <button className="close-x-btn" onClick={() => setShowLogin(false)}>
              ×
            </button>
            <h2>
              {authView === 'login' && 'Welcome Back'}
              {authView === 'signup' && 'Create Account'}
              {authView.includes('forgot') && 'Reset Password'}
            </h2>
            <form onSubmit={handleAuthSubmit}>
              {authView === 'signup' && (
                <input
                  type="text"
                  placeholder="Username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              )}
              <input
                type="email"
                placeholder="Email Address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={authView === 'forgot_reset' || (authView === 'signup' && isOtpSent)}
              />
              {((authView === 'signup' && otpRequired && isOtpSent) || authView === 'forgot_reset') && (
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  style={{ marginTop: '10px' }}
                />
              )}
              {authView !== 'forgot_email' && (authView !== 'signup' || !otpRequired || isOtpSent) && (
                <div className="password-input-container">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <span className="password-toggle-icon" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
              )}
              {((authView === 'signup' && (!otpRequired || isOtpSent)) || authView === 'forgot_reset') && (
                <input
                  type="password"
                  placeholder="Confirm Password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ marginTop: '10px' }}
                />
              )}
              {authView === 'login' && (
                <p
                  style={{ textAlign: 'right', fontSize: '12px', color: 'blue', cursor: 'pointer' }}
                  onClick={() => setAuthView('forgot_email')}
                >
                  Forgot Password?
                </p>
              )}
              <button className="login-submit" disabled={authLoading} style={{ marginTop: '15px' }}>
                {authLoading
                  ? 'Please wait...'
                  : authView === 'login'
                    ? 'Login'
                    : authView === 'forgot_email' || (authView === 'signup' && otpRequired && !isOtpSent)
                      ? 'Send OTP'
                      : 'Submit'}
              </button>
            </form>
            <p className="switch-text">
              {authView === 'login' ? (
                <span onClick={() => setAuthView('signup')}>Create Account</span>
              ) : (
                <span onClick={() => setAuthView('login')}>Back to Login</span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* ROUTES */}
      <Routes>
        <Route
          path="/"
          element={
            <>
              <div className="sale-banner">
                <p className="scrolling-text">
                  Exclusive Sale — Up to 50% Off on Premium Mattresses &nbsp; | &nbsp; Free Delivery Across
                  Tamil Nadu &nbsp; | &nbsp; 10-Year Warranty on All Products &nbsp; | &nbsp; Shop Now
                </p>
              </div>

              <div className="hero-section">
                <div className="hero-orb hero-orb-1"></div>
                <div className="hero-orb hero-orb-2"></div>
                <div className="hero-orb hero-orb-3"></div>

                <div className="hero-content">
                  <span className="hero-eyebrow">Tamil Nadu's #1 Mattress Store</span>
                  <h1 className="hero-title">
                    Sleep Better,
                    <br />
                    <span>Live Healthier</span>
                  </h1>
                  <p className="hero-subtitle">
                    Handcrafted premium mattresses built for perfect spinal support, deep sleep, and lasting
                    comfort — delivered free to your door.
                  </p>
                  <div className="hero-actions">
                    <button
                      className="hero-cta"
                      onClick={() => document.querySelector('.product-grid')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                      Shop Collections <FaArrowRight style={{ marginLeft: '8px', fontSize: '0.85rem' }} />
                    </button>
                    <div className="hero-rating">
                      <div className="hero-stars">
                        <FaStar />
                        <FaStar />
                        <FaStar />
                        <FaStar />
                        <FaStar />
                      </div>
                      <span>4.9 / 5 from 2,000+ reviews</span>
                    </div>
                  </div>
                </div>

                <div className="hero-stats">
                  <div className="stat-item">
                    <span className="stat-number">15,000+</span>
                    <span className="stat-label">Happy Customers</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <span className="stat-number">50+</span>
                    <span className="stat-label">Mattress Models</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <span className="stat-number">10 Yr</span>
                    <span className="stat-label">Warranty</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <span className="stat-number">Free</span>
                    <span className="stat-label">Delivery</span>
                  </div>
                </div>
              </div>

              <div className="trust-strip">
                <div className="trust-item">
                  <FaTruck className="trust-icon" />
                  <div>
                    <strong>Free Delivery</strong>
                    <span>Pan Tamil Nadu</span>
                  </div>
                </div>
                <div className="trust-item">
                  <FaShieldAlt className="trust-icon" />
                  <div>
                    <strong>10-Year Warranty</strong>
                    <span>On all products</span>
                  </div>
                </div>
                <div className="trust-item">
                  <FaCheckCircle className="trust-icon" />
                  <div>
                    <strong>Certified Quality</strong>
                    <span>ISI Certified</span>
                  </div>
                </div>
                <div className="trust-item">
                  <FaStar className="trust-icon" />
                  <div>
                    <strong>Top Rated</strong>
                    <span>4.9 Star Reviews</span>
                  </div>
                </div>
              </div>

              <div className="container">
                {currentUser && (
                  <p className="welcome-msg">
                    Welcome back, <strong>{currentUser}</strong>
                  </p>
                )}

                {!loading && (
                  <div className="category-section">
                    <h3>Shop by Category</h3>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        marginBottom: '16px',
                      }}
                    >
                      <input
                        type="search"
                        placeholder="Search mattresses by name, material, or category..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                          width: '100%',
                          maxWidth: '460px',
                          padding: '10px 16px',
                          borderRadius: '30px',
                          border: '1px solid #d1d5db',
                          fontSize: '0.95rem',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <div className="category-tabs-container">
                      {getCategories().map((cat) => (
                        <button
                          key={cat}
                          className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                          onClick={() => setSelectedCategory(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="product-grid">
                  {loading ? (
                    Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton-card"></div>)
                  ) : filteredProducts.length > 0 ? (
                    filteredProducts.map((p) => (
                      <ProductCard
                        key={p._id}
                        p={p}
                        navigate={navigate}
                        addToWishlist={addToWishlist}
                        addToCart={addToCart}
                      />
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>No products found matching your filters.</p>
                      <button
                        onClick={() => {
                          setSelectedCategory('All');
                          setSearchQuery('');
                        }}
                      >
                        View All Products
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          }
        />

        <Route
          path="/product/:id"
          element={<ProductDetails addToCart={addToCart} addToWishlist={addToWishlist} />}
        />
        <Route
          path="/cart"
          element={<Cart cart={cart} removeFromCart={removeFromCart} updateQuantity={updateQuantity} />}
        />
        <Route
          path="/wishlist"
          element={
            <Wishlist wishlist={wishlist} addToCart={addToCart} removeFromWishlist={removeFromWishlist} />
          }
        />
        <Route
          path="/checkout"
          element={<Checkout cart={cart} clearCart={clearCart} currentUser={currentUser} />}
        />
        <Route
          path="/profile"
          element={
            <Profile
              currentUser={currentUser}
              currentUserRole={currentUserRole}
              setCurrentUser={setCurrentUser}
              setUserAvatar={setUserAvatar}
            />
          }
        />
        <Route path="/myorders" element={<MyOrders currentUser={currentUser} />} />
        <Route path="/admin" element={<AdminOrders currentUserRole={currentUserRole} />} />
        <Route path="/about" element={<About />} />
        <Route path="/sleep-guide" element={<SleepGuide />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
