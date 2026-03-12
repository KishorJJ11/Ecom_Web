import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBookOpen, FaClock, FaArrowLeft } from 'react-icons/fa';
import '../Styles/SleepGuide.css';

const SleepGuide = () => {
  const navigate = useNavigate();

  const articles = [
    {
      id: 1,
      title: "Memory Foam vs. Spring: Which is Right for You?",
      category: "Buying Guide",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800&auto=format&fit=crop",
      excerpt: "Understand the fundamental differences between bouncy innerspring mattresses and contouring memory foam to make the best choice for your back."
    },
    {
      id: 2,
      title: "The Ultimate Guide to Mattress Maintenance",
      category: "Care",
      readTime: "4 min read",
      image: "https://images.unsplash.com/photo-1629904853716-f0bc54fea4fa?q=80&w=800&auto=format&fit=crop",
      excerpt: "A premium mattress is an investment. Learn how to clean, rotate, and protect your mattress to ensure it lasts a full decade."
    },
    {
      id: 3,
      title: "How Sleep Impacts Your Daily Productivity",
      category: "Health",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=800&auto=format&fit=crop",
      excerpt: "From focus to physical recovery, discover the science behind why deep, uninterrupted sleep is the ultimate life hack."
    }
  ];

  return (
    <div className="guide-page">
      <div className="container">
         {/* Back Button */}
         <button className="back-home-btn" onClick={() => navigate('/')}>
          <FaArrowLeft style={{marginRight:'6px'}} /> Back to Home
        </button>

        <header className="guide-header">
          <h1>Sleep <span>Better</span>. Live <span>Healthier</span>.</h1>
          <p>Expert tips, buying guides, and advice to help you achieve your best night's sleep.</p>
        </header>

        <div className="guide-grid">
          {articles.map(article => (
            <article key={article.id} className="guide-card">
              <div className="guide-img-container">
                <img src={article.image} alt={article.title} />
                <span className="guide-category">{article.category}</span>
              </div>
              <div className="guide-content">
                <div className="guide-meta">
                  <FaClock style={{marginRight: '6px'}}/> {article.readTime}
                </div>
                <h2>{article.title}</h2>
                <p>{article.excerpt}</p>
                <button className="read-more-btn">
                  Read Article <FaBookOpen style={{marginLeft: '8px'}}/>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SleepGuide;
