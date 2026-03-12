import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaShieldAlt, FaTruck, FaLeaf, FaArrowRight } from 'react-icons/fa';
import '../Styles/About.css';

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <h1>Crafting the Perfect Sleep <br/><span>for Tamil Nadu</span></h1>
          <p>
            At MethaKadai, we believe that a good day starts the night before. 
            We are dedicated to bringing premium, handcrafted mattresses directly to your doorstep.
          </p>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="about-story container">
        <div className="story-text">
          <h2>Our Story</h2>
          <p>
            What started as a small initiative to provide affordable, high-quality sleep solutions has grown into 
            Tamil Nadu's most trusted online mattress destination. We realized that buying a mattress was often 
            confusing, overpriced, and exhausting.
          </p>
          <p>
            We set out to change that by cutting out the middlemen and focusing entirely on what matters: 
            <strong> Quality materials, expert craftsmanship, and unmatched customer service.</strong>
          </p>
        </div>
        <div className="story-image">
          {/* Using a placeholder that fits the dark/premium theme, or simple illustration */}
          <img src="https://images.unsplash.com/photo-1541336318485-ebce01e23db7?q=80&w=1200&auto=format&fit=crop" alt="Premium Mattress" />
        </div>
      </section>

      {/* Core Values / Features */}
      <section className="about-values bg-light">
        <div className="container">
          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon"><FaShieldAlt /></div>
              <h3>10-Year Warranty</h3>
              <p>We stand by our craftsmanship. Every mattress is built to last a decade, guaranteed.</p>
            </div>
            <div className="value-card">
              <div className="value-icon"><FaTruck /></div>
              <h3>Free Delivery</h3>
              <p>Pan Tamil Nadu delivery at zero extra cost. Straight from our factory to your bedroom.</p>
            </div>
            <div className="value-card">
              <div className="value-icon"><FaLeaf /></div>
              <h3>Eco-Friendly Materials</h3>
              <p>Breathable, non-toxic foams and organic fabrics that are safe for you and the environment.</p>
            </div>
          </div>
        </div>
      </section>

      {/* The Team / Developers Note */}
      <section className="about-team container">
        <div className="team-content">
          <h2>Built by <span>Middle Class Developers</span></h2>
          <p>
            MethaKadai isn't just a store; it's a testament to modern engineering and design. 
            Developed with passion by Kishor J J and the team at Middle Class Developers, 
            we strive to create digital experiences that are as seamless and comfortable as our mattresses.
          </p>
          <button className="about-cta" onClick={() => navigate('/')}>
            Explore Our Collections <FaArrowRight style={{marginLeft: '8px'}}/>
          </button>
        </div>
      </section>
    </div>
  );
};

export default About;
