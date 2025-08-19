import React from "react";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import "./Blogs.css";

const Blogs = () => {
  return (
    <div className="blog-page-wrapper">
      <Navbar />
      <div className="blog-page-container">
        {/* Hero Section */}
        <div className="blog-page-hero">
          <div className="blog-page-tag">Horoscope</div>
          <h1>Know which rings you should buy according to your Horoscope</h1>
          <p>Know which rings you should buy according to your Horoscope</p>
          <div className="blog-page-meta">
            <span>8 June, 25</span>
            <span>•</span>
            <span>10mins read</span>
          </div>
        </div>

        {/* Main Blog Image */}
        <div className="blog-page-main-image">
          <img src="https://placehold.co/1281x840" alt="Blog main" />
        </div>

        {/* Blog Content */}
        <div className="blog-page-content">
          <section className="blog-page-introduction">
            <h2>Introduction</h2>
            <p>Rings are more than accessories—they can be sources of positive energy if selected according to astrological guidance. Every zodiac sign corresponds to a specific gemstone that enhances your natural strengths and balances your weaknesses.</p>
          </section>

          {/* Zodiac Sections */}
          <div className="blog-page-zodiac-sections">
            <div className="blog-page-zodiac-card">
              <div className="blog-page-zodiac-info">
                <h3>♈ Aries (March 21 – April 19)</h3>
                <p>Recommended Ring: Red Coral</p>
                <p>Metal: Gold</p>
                <p>Finger: Ring finger of the right hand</p>
                <p>Day: Tuesday</p>
                <p>💬 Aries are ruled by Mars, a planet of energy and courage. Red Coral boosts confidence and physical vitality.</p>
              </div>
              <div className="blog-page-product-card">
                <img src="https://placehold.co/626x376" alt="Ring" />
                <div className="blog-page-product-info">
                  <p className="blog-page-price">₹8,500</p>
                  <button className="blog-page-add-to-cart">Add to Cart</button>
                  <button className="blog-page-buy-now">Buy Now</button>
                </div>
              </div>
            </div>
          </div>

          {/* Conclusion */}
          <section className="blog-page-conclusion">
            <h2>🧘‍♀️ Conclusion: Let the Stars Choose Your Ring</h2>
            <p>Jewelry becomes more powerful when it aligns with your astrological identity. Choose consciously—and consult an astrologer for personalized advice.</p>
          </section>
        </div>

        {/* Comments Section */}
        <div className="blog-page-comments">
          {/* Comments components will go here */}
        </div>

        {/* Related Articles */}
        <div className="blog-page-related">
          <h3>Most Read</h3>
          {/* Related articles cards will go here */}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Blogs;