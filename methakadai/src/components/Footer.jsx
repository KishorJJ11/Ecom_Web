import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaInstagram, FaWhatsapp, FaMapMarkerAlt, FaEnvelope, FaPhoneAlt } from 'react-icons/fa';
import '../Styles/Footer.css';
import logo from '../assets/MClogo.jpeg'; // Make sure this path is correct

const Footer = () => {
  const navigate = useNavigate();
  const [showDevModal, setShowDevModal] = useState(false);

  return (
    <>
      <footer className="footer-container">
        <div className="footer-content ultra-compact">
          
          {/* Brand & Socials combined left */}
          <div className="footer-section brand-compact">
            <h3>MethaKadai</h3>
            <div className="social-icons">
              <span className="icon"><a href="https://instagram.com/methakadai" target="_blank" rel="noopener noreferrer" className='a-icon'><FaInstagram /></a></span>
              <span className="icon"><a href="https://wa.me/919487411400" target="_blank" rel="noopener noreferrer" className='a-icon'><FaWhatsapp /></a></span>
            </div>
          </div>

          {/* Contact info combined center/right */}
          <div className="footer-section contact-ultra">
            <p><FaMapMarkerAlt /> Coimbatore &nbsp;|&nbsp; <FaPhoneAlt /> +91 9487411400 &nbsp;|&nbsp; <FaEnvelope /> mkmenterprises92@gmail.com</p>
            <div className="footer-quick-links">
              <span onClick={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Home</span> • 
              <span onClick={() => { navigate('/about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}> About Us</span> • 
              <span onClick={() => { navigate('/sleep-guide'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}> Sleep Guide</span> • 
              <span onClick={() => { navigate('/cart'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}> Cart</span> • 
              <span onClick={() => { navigate('/myorders'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}> Orders</span>
            </div>
          </div>
          
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p>&copy; 2019 MethaKadai. All rights reserved.</p>
          <p className="developer-credit" onClick={() => setShowDevModal(true)}>
            Developed by <span>Middle Class Developers</span>
          </p>
        </div>
      </footer>

      {/* --- DEVELOPER INFO MODAL --- */}
      {showDevModal && (
        <div className="dev-modal-overlay" onClick={() => setShowDevModal(false)}>
          <div className="dev-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setShowDevModal(false)}>×</button>
            
            <div className="dev-logo-container">
              {/* Using the same logo or a specific Dev Logo if you have one */}
              <img src={logo} alt="MCD Logo" className="dev-logo" />
            </div>

            <h2>Middle Class Developers</h2>
            <p className="tagline">Turning Coffee into Code <span className='tagline-emoji'>☕</span></p>

            <div className="dev-profile">
                <div className="role-badge">Owner & Lead Developer</div>
                <h3 className="dev-name">Kishor J J</h3>
            </div>

            <a 
                href="https://instagram.com/middleclass.devs" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="insta-btn"
            >
                <FaInstagram /> Follow on Instagram
            </a>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;