import React, { useState } from 'react';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import './Blogs.css';
import bgImage from '../../images/LandingPage/bgimage.png';
import image1 from '../../images/LandingPage/image1.png';
import image2 from '../../images/LandingPage/image2.png';
import image3 from '../../images/LandingPage/image3.png';
import image4 from '../../images/LandingPage/image4.png';
import image5 from '../../images/LandingPage/image5.png';
import image6 from '../../images/LandingPage/image6.png';
import ZodiacDiscovery from './ZodiacDiscovery';

const BLOG_CATEGORIES = [
  'Trends',
  'Auctions',
  'Jewelry Care',
  'Designer Highlights',
  'Behind the Scenes',
];

const BLOG_POSTS = [
  {
    id: 1,
    title: 'The Art of Layering Fine Jewelry',
    excerpt: 'Discover how to layer necklaces, bracelets, and rings for a modern, luxurious look. Tips from top stylists and designers.',
    image: image1,
    date: '2024-06-01',
    category: 'Trends',
    author: 'Sophia Vermeer',
    content: 'Full content for The Art of Layering Fine Jewelry...'
  },
  {
    id: 2,
    title: 'Auction Spotlight: Rare Emerald Pieces',
    excerpt: 'A look at the most coveted emerald jewelry from our latest auction. See what makes these pieces so special.',
    image: image2,
    date: '2024-05-20',
    category: 'Auctions',
    author: 'James Cartier',
    content: 'Full content for Auction Spotlight: Rare Emerald Pieces...'
  },
  {
    id: 3,
    title: 'Caring for Your Heirloom Jewels',
    excerpt: 'Expert advice on cleaning, storing, and insuring your most precious jewelry. Keep your treasures sparkling for generations.',
    image: image3,
    date: '2024-05-10',
    category: 'Jewelry Care',
    author: 'Elena Goldsmith',
    content: 'Full content for Caring for Your Heirloom Jewels...'
  },
  {
    id: 4,
    title: 'Meet the Designer: Lucia Bianchi',
    excerpt: 'An exclusive interview with Lucia Bianchi, whose bold designs are redefining modern luxury.',
    image: image4,
    date: '2024-04-28',
    category: 'Designer Highlights',
    author: 'Editorial Team',
    content: 'Full content for Meet the Designer: Lucia Bianchi...'
  },
  {
    id: 5,
    title: 'Behind the Scenes: Our Gem Sourcing Journey',
    excerpt: 'Follow our team as we travel the world to source the finest gems, ensuring ethical and sustainable practices.',
    image: image5,
    date: '2024-04-15',
    category: 'Behind the Scenes',
    author: 'Maya Kapoor',
    content: 'Full content for Behind the Scenes: Our Gem Sourcing Journey...'
  },
  {
    id: 6,
    title: '2024 Jewelry Trends: What to Watch',
    excerpt: 'From bold gold to colored stones, explore the top jewelry trends for the year ahead.',
    image: image6,
    date: '2024-04-01',
    category: 'Trends',
    author: 'Sophia Vermeer',
    content: 'Full content for 2024 Jewelry Trends: What to Watch...'
  },
];

function formatDate(dateStr) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString(undefined, options);
}

const BlogCard = ({ post, onReadMore }) => (
  <div className="blog-card">
    <div className="blog-card-image-wrapper">
      <img src={post.image} alt={post.title} className="blog-card-image" />
      <div className="blog-card-category">{post.category}</div>
    </div>
    <div className="blog-card-content">
      <div className="blog-card-date">{formatDate(post.date)}</div>
      <h3 className="blog-card-title">{post.title}</h3>
      <p className="blog-card-excerpt">{post.excerpt}</p>
      <button className="blog-card-readmore" onClick={() => onReadMore(post)}>
        Read More
      </button>
    </div>
  </div>
);

const BlogSidebar = ({ categories, selected, onSelect }) => (
  <aside className="blog-sidebar">
    <h4 className="sidebar-title">Categories</h4>
    <ul className="sidebar-list">
      {categories.map((cat) => (
        <li
          key={cat}
          className={selected === cat ? 'sidebar-item active' : 'sidebar-item'}
          onClick={() => onSelect(cat)}
        >
          {cat}
        </li>
      ))}
    </ul>
  </aside>
);

const BlogHero = () => (
  <section className="blog-hero" style={{ backgroundImage: `url(${bgImage})` }}>
    <div className="blog-hero-overlay" />
    <div className="blog-hero-content">
      <h1 className="blog-hero-title">Our Journal</h1>
      <p className="blog-hero-subtitle">Stories, tips, and trends in fine jewelry.</p>
    </div>
  </section>
);

const BlogSingle = ({ post, onBack }) => (
  <div className="blog-single">
    <button className="blog-single-back" onClick={onBack}>&larr; Back to Blog</button>
    <div className="blog-single-header">
      <img src={post.image} alt={post.title} className="blog-single-image" />
      <div className="blog-single-meta">
        <span className="blog-single-category">{post.category}</span>
        <span className="blog-single-date">{formatDate(post.date)}</span>
        <span className="blog-single-author">By {post.author}</span>
      </div>
      <h2 className="blog-single-title">{post.title}</h2>
    </div>
    <div className="blog-single-content">
      <p>{post.content}</p>
      {/* Add more rich content, images, quotes, etc. here */}
    </div>
    <div className="blog-single-share">
      <span>Share:</span>
      <button className="share-btn">FB</button>
      <button className="share-btn">TW</button>
      <button className="share-btn">IN</button>
    </div>
    {/* Placeholder for comments section */}
    <div className="blog-single-comments">
      <h4>Comments</h4>
      <p className="comments-placeholder">Comments coming soon...</p>
    </div>
  </div>
);

// Zodiac sign data and SVG icons
const ZODIAC_SIGNS = [
  {
    name: 'Aries',
    date: 'Mar 21 - Apr 19',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M12 36C12 22 24 8 36 36" stroke="#bfa76a" strokeWidth="3" strokeLinecap="round"/><path d="M36 36C36 22 24 8 12 36" stroke="#bfa76a" strokeWidth="3" strokeLinecap="round"/></svg>
    ),
    gemstone: 'Diamond',
    style: 'Bold statement rings',
    description: 'Diamonds enhance Aries’ confidence and leadership. Opt for bold, modern designs that match your dynamic energy.'
  },
  {
    name: 'Taurus',
    date: 'Apr 20 - May 20',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="28" r="10" stroke="#bfa76a" strokeWidth="3"/><path d="M14 14C16 10 32 10 34 14" stroke="#bfa76a" strokeWidth="3" strokeLinecap="round"/></svg>
    ),
    gemstone: 'Emerald',
    style: 'Classic, earthy rings',
    description: 'Emeralds bring harmony and prosperity to Taurus. Choose timeless, nature-inspired pieces.'
  },
  {
    name: 'Gemini',
    date: 'May 21 - Jun 20',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M16 10V38" stroke="#bfa76a" strokeWidth="3"/><path d="M32 10V38" stroke="#bfa76a" strokeWidth="3"/><path d="M12 14C20 18 28 18 36 14" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Agate',
    style: 'Versatile, stackable rings',
    description: 'Agate supports Gemini’s adaptability. Go for playful, stackable styles that suit your dual nature.'
  },
  {
    name: 'Cancer',
    date: 'Jun 21 - Jul 22',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><circle cx="16" cy="32" r="4" stroke="#bfa76a" strokeWidth="3"/><circle cx="32" cy="16" r="4" stroke="#bfa76a" strokeWidth="3"/><path d="M12 32C12 24 36 24 36 16" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Moonstone',
    style: 'Soft, feminine rings',
    description: 'Moonstone nurtures Cancer’s intuition. Choose delicate, vintage-inspired pieces.'
  },
  {
    name: 'Leo',
    date: 'Jul 23 - Aug 22',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><circle cx="32" cy="16" r="8" stroke="#bfa76a" strokeWidth="3"/><path d="M32 24C32 36 12 36 12 24" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Ruby',
    style: 'Dramatic, gold rings',
    description: 'Rubies amplify Leo’s passion. Opt for bold gold rings with regal flair.'
  },
  {
    name: 'Virgo',
    date: 'Aug 23 - Sep 22',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M16 38V10M16 10C20 18 28 18 32 10M32 10V38" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Sapphire',
    style: 'Minimal, refined rings',
    description: 'Sapphires support Virgo’s wisdom. Choose clean, understated designs.'
  },
  {
    name: 'Libra',
    date: 'Sep 23 - Oct 22',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect x="12" y="32" width="24" height="4" rx="2" fill="#bfa76a"/><path d="M24 32C24 24 36 24 36 16" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Opal',
    style: 'Balanced, symmetrical rings',
    description: 'Opals enhance Libra’s harmony. Look for balanced, symmetrical pieces.'
  },
  {
    name: 'Scorpio',
    date: 'Oct 23 - Nov 21',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M16 10V38M16 38C24 30 32 38 32 10" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Topaz',
    style: 'Mysterious, dark rings',
    description: 'Topaz empowers Scorpio’s depth. Choose rings with dark stones or intricate details.'
  },
  {
    name: 'Sagittarius',
    date: 'Nov 22 - Dec 21',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M12 36L36 12" stroke="#bfa76a" strokeWidth="3"/><path d="M28 12H36V20" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Turquoise',
    style: 'Adventurous, boho rings',
    description: 'Turquoise inspires Sagittarius’ wanderlust. Go for bold, bohemian styles.'
  },
  {
    name: 'Capricorn',
    date: 'Dec 22 - Jan 19',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M16 10V38M16 38C24 30 32 38 32 10" stroke="#bfa76a" strokeWidth="3"/><circle cx="32" cy="38" r="4" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Garnet',
    style: 'Structured, vintage rings',
    description: 'Garnet grounds Capricorn’s ambition. Choose structured, vintage-inspired pieces.'
  },
  {
    name: 'Aquarius',
    date: 'Jan 20 - Feb 18',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M12 20C16 16 32 16 36 20" stroke="#bfa76a" strokeWidth="3"/><path d="M12 28C16 24 32 24 36 28" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Amethyst',
    style: 'Modern, artistic rings',
    description: 'Amethyst sparks Aquarius’ creativity. Opt for modern, artistic designs.'
  },
  {
    name: 'Pisces',
    date: 'Feb 19 - Mar 20',
    icon: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M12 24C20 16 28 32 36 24" stroke="#bfa76a" strokeWidth="3"/><circle cx="12" cy="24" r="4" stroke="#bfa76a" strokeWidth="3"/><circle cx="36" cy="24" r="4" stroke="#bfa76a" strokeWidth="3"/></svg>
    ),
    gemstone: 'Aquamarine',
    style: 'Dreamy, fluid rings',
    description: 'Aquamarine enhances Pisces’ intuition. Choose dreamy, fluid designs.'
  },
];

function getZodiacByDate(dateStr) {
  // Expects dateStr as YYYY-MM-DD
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  // Zodiac date ranges (month, day)
  const zodiacRanges = [
    { sign: 'Capricorn', from: [1, 1], to: [1, 19] },
    { sign: 'Aquarius', from: [1, 20], to: [2, 18] },
    { sign: 'Pisces', from: [2, 19], to: [3, 20] },
    { sign: 'Aries', from: [3, 21], to: [4, 19] },
    { sign: 'Taurus', from: [4, 20], to: [5, 20] },
    { sign: 'Gemini', from: [5, 21], to: [6, 20] },
    { sign: 'Cancer', from: [6, 21], to: [7, 22] },
    { sign: 'Leo', from: [7, 23], to: [8, 22] },
    { sign: 'Virgo', from: [8, 23], to: [9, 22] },
    { sign: 'Libra', from: [9, 23], to: [10, 22] },
    { sign: 'Scorpio', from: [10, 23], to: [11, 21] },
    { sign: 'Sagittarius', from: [11, 22], to: [12, 21] },
    { sign: 'Capricorn', from: [12, 22], to: [12, 31] },
  ];
  for (const z of zodiacRanges) {
    const from = new Date(date.getFullYear(), z.from[0] - 1, z.from[1]);
    const to = new Date(date.getFullYear(), z.to[0] - 1, z.to[1]);
    if (date >= from && date <= to) return z.sign;
  }
  return null;
}

const ZodiacSection = () => {
  const [selected, setSelected] = React.useState(null);
  const [birthDate, setBirthDate] = React.useState('');
  const [autoDetected, setAutoDetected] = React.useState(null);
  const [showTip, setShowTip] = React.useState(false);

  // Horoscope tip of the day (optional)
  const tips = [
    'Today is a great day to try something new in your style.',
    'Let your jewelry reflect your inner confidence.',
    'A touch of gold brings luck today.',
    'Wear your birthstone for extra energy.',
    'Elegance is always in season.'
  ];
  React.useEffect(() => {
    setShowTip(true);
    const timeout = setTimeout(() => setShowTip(false), 7000);
    return () => clearTimeout(timeout);
  }, [selected]);

  // Auto-detect zodiac from birth date
  React.useEffect(() => {
    if (birthDate) {
      const sign = getZodiacByDate(birthDate);
      setAutoDetected(sign);
      setSelected(sign);
    }
  }, [birthDate]);

  const handleSelect = (sign) => {
    setSelected(sign);
    setShowTip(true);
  };

  const suggestion = ZODIAC_SIGNS.find(z => z.name === selected);

  return (
    <section className="zodiac-section">
      <div className="zodiac-title-group">
        <h2 className="zodiac-title">Discover Jewelry by Your Zodiac</h2>
        <p className="zodiac-subtitle">Know which rings you should buy according to your Horoscope</p>
      </div>
      <div className="zodiac-birthdate-row">
        <label htmlFor="birthdate" className="zodiac-birthdate-label">Enter your birth date:</label>
        <input
          type="date"
          id="birthdate"
          className="zodiac-birthdate-input"
          value={birthDate}
          onChange={e => setBirthDate(e.target.value)}
        />
        {autoDetected && <span className="zodiac-autodetect">({autoDetected})</span>}
      </div>
      <div className="zodiac-grid">
        {ZODIAC_SIGNS.map((z, idx) => (
          <div
            key={z.name}
            className={`zodiac-card${selected === z.name ? ' selected' : ''}`}
            onClick={() => handleSelect(z.name)}
            style={{ animationDelay: `${idx * 0.04}s` }}
          >
            <div className="zodiac-icon">{z.icon}</div>
            <div className="zodiac-name">{z.name}</div>
            <div className="zodiac-date">{z.date}</div>
          </div>
        ))}
      </div>
      <div className={`zodiac-suggestion${suggestion ? ' show' : ''}`}
        style={{ opacity: suggestion ? 1 : 0, pointerEvents: suggestion ? 'auto' : 'none' }}>
        {suggestion && (
          <div className="zodiac-suggestion-content">
            <div className="zodiac-suggestion-header">
              <span className="zodiac-suggestion-icon">{suggestion.icon}</span>
              <span className="zodiac-suggestion-sign">{suggestion.name}</span>
            </div>
            <div className="zodiac-suggestion-gem">Recommended Gemstone: <b>{suggestion.gemstone}</b></div>
            <div className="zodiac-suggestion-style">Style: <b>{suggestion.style}</b></div>
            <div className="zodiac-suggestion-desc">{suggestion.description}</div>
            <button className="zodiac-view-btn">View Collection</button>
          </div>
        )}
      </div>
      {showTip && (
        <div className="zodiac-tip">{tips[Math.floor(Math.random() * tips.length)]}</div>
      )}
    </section>
  );
};

const Blogs = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [singlePost, setSinglePost] = useState(null);

  const filteredPosts =
    selectedCategory === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === selectedCategory);

  return (
    <div className="blogs-page">
      <Navbar />
      <BlogHero />
      <ZodiacDiscovery />
      <div className="blogs-main">
        <BlogSidebar
          categories={['All', ...BLOG_CATEGORIES]}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
        <div className="blogs-content">
          {singlePost ? (
            <BlogSingle post={singlePost} onBack={() => setSinglePost(null)} />
          ) : (
            <div className="blogs-grid">
              {filteredPosts.map((post) => (
                <BlogCard key={post.id} post={post} onReadMore={setSinglePost} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Blogs;
