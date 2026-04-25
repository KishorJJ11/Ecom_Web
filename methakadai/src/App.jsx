import { useEffect, useState } from 'react';
// import axios from 'axios';
import * as db from './utils/db';
import { Routes, Route, useNavigate } from 'react-router-dom'; 
import { Toaster, toast } from 'react-hot-toast';
import { FaEye, FaEyeSlash, FaArrowLeft, FaShoppingCart, FaHeart, FaBed, FaTruck, FaShieldAlt, FaStar, FaCheckCircle, FaArrowRight } from 'react-icons/fa'; 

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

const ProductCard = ({ p, navigate, addToWishlist, addToCart }) => {
    const [imgIdx, setImgIdx] = useState(0);
    const sellingPrice = Number(p.price);
    const mrp = (p.mrp && Number(p.mrp) > sellingPrice) ? Number(p.mrp) : sellingPrice;
    const discount = mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
    const hasMultiple = p.images && p.images.length > 1;

    return (
        <div className="product-card">
            {/* Image Wrapper */}
            <div className="card-image-wrapper" style={{position: 'relative'}}>
                <img
                    src={(p.images && p.images[imgIdx]) || "https://placehold.co/400"}
                    alt={p.name}
                    onClick={() => navigate(`/product/${p._id}`)}
                    onError={(e)=>{e.target.src="https://placehold.co/400"}}
                />
                
                {/* ⬅️ ➡️ Arrows to view photos before clicking 'view details' */}
                {hasMultiple && (
                    <div style={{position:'absolute', top:'50%', left:0, width:'100%', display:'flex', justifyContent:'space-between', padding:'0 5px', transform:'translateY(-50%)', zIndex: 2}}>
                        <button onClick={(e) => { e.stopPropagation(); setImgIdx(prev => prev === 0 ? p.images.length - 1 : prev - 1); }} style={{background:'rgba(255,255,255,0.8)', border:'none', borderRadius:'50%', width:'28px', height:'28px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 2px 5px rgba(0,0,0,0.2)'}}>‹</button>
                        <button onClick={(e) => { e.stopPropagation(); setImgIdx(prev => prev === p.images.length - 1 ? 0 : prev + 1); }} style={{background:'rgba(255,255,255,0.8)', border:'none', borderRadius:'50%', width:'28px', height:'28px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 2px 5px rgba(0,0,0,0.2)'}}>›</button>
                    </div>
                )}

                {/* Photo Pagination Dots */}
                {hasMultiple && (
                    <div style={{position:'absolute', bottom:'10px', left:0, width:'100%', display:'flex', justifyContent:'center', gap:'4px', zIndex: 2}}>
                        {p.images.map((_, idx) => (
                            <div key={idx} style={{width:'6px', height:'6px', borderRadius:'50%', background: imgIdx === idx ? 'var(--primary)' : 'rgba(255,255,255,0.6)'}}></div>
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
                        <FaShoppingCart style={{marginRight:'5px'}} /> Add
                    </button>
                </div>
            </div>
        </div>
    );
};

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]); 
  
  // Auth States
  const [showLogin, setShowLogin] = useState(false);
  const [authView, setAuthView] = useState("login"); 
  const [showPassword, setShowPassword] = useState(false);
  
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState(""); 
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem("methaUser");
    return storedUser ? JSON.parse(storedUser) : null;
});
  
  // 🔥 NEW STATE: Profile Picture Bridge
  const [userAvatar, setUserAvatar] = useState(null);

  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const navigate = useNavigate();
  const API_URL = import.meta.env.DEV ? "http://localhost:5000" : "https://methakadai.onrender.com"; 

  // 🔥 HELPER: Fetch Avatar
  const fetchUserAvatar = async (uName) => {
    if(!uName) return;
    try {
        const user = await db.getUser(uName);
        if(user && user.profilePic) setUserAvatar(user.profilePic);
    } catch(e) { console.error("Avatar error"); }
  };

  useEffect(() => {
    setLoading(true); 
    db.getProducts()
      .then(res => {
        setProducts(Array.isArray(res) ? res : []);
        setLoading(false); 
      })
      .catch(err => { console.error(err); setProducts([]); setLoading(false); });
  }, []);

  useEffect(() => { 
      const storedUser = localStorage.getItem("methaUser"); 
      if (storedUser) {
          const user = JSON.parse(storedUser);
          setCurrentUser(user);
          fetchUserAvatar(user); // 🔥 Fetch photo on reload
      }
  }, []);

  useEffect(() => {
    if(!showLogin) { setAuthView("login"); setUsername(""); setEmail(""); setPassword(""); setConfirmPassword(""); setOtp(""); setIsOtpSent(false); }
  }, [showLogin]);

  const getCategories = () => ["All", ...new Set(products.map(p => p.category || "General").filter(cat => cat !== "General"))];
  const filteredProducts = selectedCategory === "All" ? products : products.filter(p => (p.category || "General") === selectedCategory);

  const addToCart = (p) => {
    if (!currentUser) { toast.error("Login Required"); setShowLogin(true); return; }
    const exist = cart.find(i => i._id === p._id);
    if (exist) { setCart(cart.map(i => i._id === p._id ? { ...i, quantity: i.quantity + 1 } : i)); toast.success("Updated Quantity"); }
    else { setCart([...cart, { ...p, quantity: 1 }]); toast.success("Added to Cart"); }
  };
  const updateQuantity = (id, amt) => setCart(cart.map(i => i._id === id ? { ...i, quantity: Math.max(1, i.quantity + amt) } : i));
  const removeFromCart = (id) => setCart(cart.filter((_, i) => i !== id));
  const clearCart = () => setCart([]);
  const addToWishlist = (p) => { if (!currentUser) { setShowLogin(true); return; } if (!wishlist.find(i => i._id === p._id)) { setWishlist([...wishlist, p]); toast.success("Added to Wishlist"); } };
  const removeFromWishlist = (id) => setWishlist(wishlist.filter(i => i._id !== id));
  
  const handleLogout = () => { 
      localStorage.removeItem("methaUser"); 
      setCurrentUser(null); 
      setUserAvatar(null); // 🔥 Clear photo
      toast.success("Logged out"); 
      navigate('/'); 
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (authView === "login") {
        try {
            const user = await db.login(email, password);
            toast.success("Login Successful"); 
            setCurrentUser(user.username);
            fetchUserAvatar(user.username);
            localStorage.setItem("methaUser", JSON.stringify(user.username)); setShowLogin(false);
        } catch (error) { toast.error(error.message || "Login Failed"); }
    } else if (authView === "signup") {
        try {
            const user = await db.signup(username, email, password);
            toast.success("Registered!"); 
            setCurrentUser(user.username);
            fetchUserAvatar(user.username);
            localStorage.setItem("methaUser", JSON.stringify(user.username)); setShowLogin(false);
        } catch (error) { toast.error(error.message || "Signup failed"); }
    } else if (authView === "forgot_email") {
        toast.error("Forgot password not supported in offline mode.");
    }
  };

  return (
    <div className="app-wrapper">
      <Toaster position="bottom-center" />
      
      {/* 🔥 PASS 'userAvatar' to Navbar */}
      <Navbar 
        cartCount={cart.length} wishlistCount={wishlist.length} setShowLogin={setShowLogin} 
        currentUser={currentUser} handleLogout={handleLogout}
        userAvatar={userAvatar} // ✅ Pass State
      /> 

      {/* LOGIN POPUP */}
      {showLogin && (
        <div className="login-overlay" onClick={() => setShowLogin(false)}>
          <div className="login-box" onClick={(e) => e.stopPropagation()}>
            <button className="close-x-btn" onClick={() => setShowLogin(false)}>×</button>
            <h2>{authView === 'login' && 'Welcome Back'}{authView === 'signup' && 'Create Account'}{authView.includes('forgot') && 'Reset Password'}</h2>
            <form onSubmit={handleAuthSubmit}>
              {authView === 'signup' && <input type="text" placeholder="Username" required value={username} onChange={(e) => setUsername(e.target.value)}/>}
              <input type="email" placeholder="Email Address" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={authView === 'forgot_reset' || (authView === 'signup' && isOtpSent)} />
              {authView !== 'forgot_email' && (
                <div className="password-input-container">
                    <input type={showPassword ? "text" : "password"} placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)}/>
                    <span className="password-toggle-icon" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <FaEyeSlash /> : <FaEye />}</span>
                </div>
              )}
              {(authView === 'signup' || authView === 'forgot_reset') && <input type="password" placeholder="Confirm Password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{marginTop:'10px'}} />}
              {authView === 'login' && <p style={{textAlign:'right', fontSize:'12px', color:'blue', cursor:'pointer'}} onClick={() => setAuthView('forgot_email')}>Forgot Password?</p>}
              <button className="login-submit" style={{marginTop:'15px'}}>{authView === 'login' ? 'Login' : authView === 'forgot_email' ? 'Send OTP' : 'Submit'}</button>
            </form>
            <p className="switch-text">{authView === 'login' ? <span onClick={() => setAuthView('signup')}>Create Account</span> : <span onClick={() => setAuthView('login')}>Back to Login</span>}</p>
          </div>
        </div>
      )}

      {/* ROUTES */}
      <Routes>
        <Route path="/" element={
            <>
                {/* Sale Banner */}
                <div className="sale-banner">
                  <p className="scrolling-text">Exclusive Sale — Up to 50% Off on Premium Mattresses &nbsp; | &nbsp; Free Delivery Across Tamil Nadu &nbsp; | &nbsp; 10-Year Warranty on All Products &nbsp; | &nbsp; Shop Now</p>
                </div>

                {/* Hero Section */}
                <div className="hero-section">
                  {/* Decorative orbs */}
                  <div className="hero-orb hero-orb-1"></div>
                  <div className="hero-orb hero-orb-2"></div>
                  <div className="hero-orb hero-orb-3"></div>

                  <div className="hero-content">
                    <span className="hero-eyebrow">Tamil Nadu's #1 Mattress Store</span>
                    <h1 className="hero-title">
                      Sleep Better,<br />
                      <span>Live Healthier</span>
                    </h1>
                    <p className="hero-subtitle">
                      Handcrafted premium mattresses built for perfect spinal support, deep sleep, and lasting comfort — delivered free to your door.
                    </p>
                    <div className="hero-actions">
                      <button className="hero-cta" onClick={() => document.querySelector('.product-grid')?.scrollIntoView({behavior:'smooth'})}>
                        Shop Collections <FaArrowRight style={{marginLeft:'8px', fontSize:'0.85rem'}} />
                      </button>
                      <div className="hero-rating">
                        <div className="hero-stars">
                          <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                        </div>
                        <span>4.9 / 5 from 2,000+ reviews</span>
                      </div>
                    </div>
                  </div>

                  {/* Stats Bar */}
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

                {/* Trust Badges */}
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
                {currentUser && <p className="welcome-msg">Welcome back, <strong>{currentUser}</strong></p>}
                
                {!loading && (
                    <div className="category-section">
                        <h3>Shop by Category</h3>
                        <div className="category-tabs-container">
                            {getCategories().map(cat => (
                                <button key={cat} className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`} onClick={() => setSelectedCategory(cat)}>{cat}</button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="product-grid">
                    {loading ? (Array.from({length:8}).map((_,i)=><div key={i} className="skeleton-card"></div>)) : (
                        filteredProducts.length > 0 ? (
                            filteredProducts.map(p => (
                                <ProductCard key={p._id} p={p} navigate={navigate} addToWishlist={addToWishlist} addToCart={addToCart} />
                            ))
                        ) : (
                          <div className="empty-state">
                            <p>No products found in this category.</p>
                            <button onClick={() => setSelectedCategory("All")}>View All Products</button>
                          </div>
                        )
                    )}
                </div>
            </div>
            </>
        } />
        
        <Route path="/product/:id" element={<ProductDetails addToCart={addToCart} />} />
        <Route path="/cart" element={<Cart cart={cart} removeFromCart={removeFromCart} updateQuantity={updateQuantity} />} />
        <Route path="/wishlist" element={<Wishlist wishlist={wishlist} addToCart={addToCart} removeFromWishlist={removeFromWishlist} />} />
        <Route path="/checkout" element={<Checkout cart={cart} clearCart={clearCart} currentUser={currentUser} />} />
        
        {/* 🔥 PASS 'setUserAvatar' to Profile */}
        <Route 
            path="/profile" 
            element={
                <Profile 
                    currentUser={currentUser} 
                    setCurrentUser={setCurrentUser} 
                    setUserAvatar={setUserAvatar} // ✅ Pass Setter Logic
                />
            } 
        />
        
        <Route path="/myorders" element={<MyOrders currentUser={currentUser} />} />
        <Route path="/admin" element={<AdminOrders />} />
        
        {/* 🔥 NEW CONTENT PAGES */}
        <Route path="/about" element={<About />} />
        <Route path="/sleep-guide" element={<SleepGuide />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;