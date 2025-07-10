import React, { useState, useEffect, useRef } from 'react';
import { productAPI } from '../../services/api';
import './Blogs.css';

// Zodiac data mapping
const ZODIAC_DATA = {
  Aries:    { dates: 'Mar 21 - Apr 19', gemstone: 'Diamond', metal: 'Rose Gold', style: 'Bold', blurb: `Confident, passionate, and energetic, Aries are natural leaders who love to stand out. Diamonds, with their brilliance and strength, perfectly match your fiery spirit. Bold, statement pieces in rose gold amplify your dynamic energy and help you shine in any room. Choose jewelry that makes you feel unstoppable and celebrates your adventurous side. Let your accessories be as fearless as you are!` },
  Taurus:   { dates: 'Apr 20 - May 20', gemstone: 'Emerald', metal: 'Yellow Gold', style: 'Classic', blurb: `Grounded, elegant, and deeply connected to nature, Taurus values timeless beauty and comfort. Emeralds bring harmony and prosperity, reflecting your love for the finer things in life. Classic, earthy designs in yellow gold suit your refined taste and enduring loyalty. Choose jewelry that feels luxurious and soothing, just like your presence. Let your style be a testament to your unwavering strength and grace.` },
  Gemini:   { dates: 'May 21 - Jun 20', gemstone: 'Pearl', metal: 'White Gold', style: 'Trendy', blurb: `Versatile, expressive, and endlessly curious, Geminis thrive on change and creativity. Pearls, with their adaptability and luster, mirror your dual nature and quick wit. Trendy, stackable rings and playful designs in white gold let you mix and match to suit your mood. Choose jewelry that sparks conversation and keeps up with your ever-changing style. Let your accessories reflect your lively, social spirit!` },
  Cancer:   { dates: 'Jun 21 - Jul 22', gemstone: 'Ruby', metal: 'Platinum', style: 'Elegant', blurb: `Sensitive, intuitive, and deeply caring, Cancer is drawn to jewelry with meaning and sentiment. Rubies, symbolizing love and protection, resonate with your nurturing heart. Elegant, vintage-inspired pieces in platinum offer a sense of security and timeless beauty. Choose jewelry that feels like a cherished heirloom and connects you to your roots. Let your style be a gentle embrace for yourself and those you love.` },
  Leo:      { dates: 'Jul 23 - Aug 22', gemstone: 'Peridot', metal: 'Gold', style: 'Dramatic', blurb: `Charismatic, bold, and always in the spotlight, Leos love to make a statement. Peridot, with its vibrant glow, enhances your natural magnetism and creativity. Dramatic, eye-catching designs in gold reflect your regal flair and love for luxury. Choose jewelry that turns heads and celebrates your confidence. Let your accessories be as radiant and unforgettable as you are!` },
  Virgo:    { dates: 'Aug 23 - Sep 22', gemstone: 'Sapphire', metal: 'White Gold', style: 'Minimal', blurb: `Practical, sophisticated, and detail-oriented, Virgos appreciate clean lines and refined elegance. Sapphires, symbolizing wisdom and clarity, support your thoughtful nature. Minimal, understated pieces in white gold suit your preference for subtle beauty and versatility. Choose jewelry that feels purposeful and polished, perfect for every occasion. Let your style reflect your quiet strength and impeccable taste.` },
  Libra:    { dates: 'Sep 23 - Oct 22', gemstone: 'Opal', metal: 'Rose Gold', style: 'Balanced', blurb: `Charming, diplomatic, and a lover of harmony, Libras are drawn to jewelry with beauty in all forms. Opals, with their shifting colors, mirror your ability to see every side and create balance. Symmetrical, graceful designs in rose gold highlight your romantic and artistic side. Choose jewelry that brings people together and adds a touch of elegance to your day. Let your accessories be a symbol of your quest for peace and connection.` },
  Scorpio:  { dates: 'Oct 23 - Nov 21', gemstone: 'Topaz', metal: 'Platinum', style: 'Mysterious', blurb: `Intense, passionate, and mysterious, Scorpios are drawn to jewelry with depth and intrigue. Topaz, with its rich hues, empowers your transformative spirit and emotional strength. Dark, intricate designs in platinum reflect your love for secrets and the unknown. Choose jewelry that tells a story and invites curiosity. Let your style be as enigmatic and powerful as your presence.` },
  Sagittarius: { dates: 'Nov 22 - Dec 21', gemstone: 'Turquoise', metal: 'Silver', style: 'Boho', blurb: `Adventurous, optimistic, and free-spirited, Sagittarius loves jewelry that inspires wanderlust. Turquoise, a stone of travel and protection, matches your global outlook and zest for life. Boho, eclectic pieces in silver let you express your individuality and love for discovery. Choose jewelry that reminds you of your journeys and dreams. Let your accessories be a passport to new experiences!` },
  Capricorn: { dates: 'Dec 22 - Jan 19', gemstone: 'Garnet', metal: 'Gold', style: 'Vintage', blurb: `Ambitious, disciplined, and classic, Capricorns appreciate jewelry with history and substance. Garnet, symbolizing success and perseverance, grounds your determined nature. Vintage, structured designs in gold reflect your respect for tradition and achievement. Choose jewelry that stands the test of time and marks your milestones. Let your style be a legacy of your hard work and wisdom.` },
  Aquarius: { dates: 'Jan 20 - Feb 18', gemstone: 'Amethyst', metal: 'Platinum', style: 'Modern', blurb: `Innovative, artistic, and ahead of your time, Aquarius loves jewelry that breaks the mold. Amethyst, a stone of vision and originality, fuels your creativity and humanitarian spirit. Modern, artistic pieces in platinum let you express your unique perspective. Choose jewelry that sparks change and conversation. Let your accessories be a reflection of your bold ideas and open mind.` },
  Pisces:   { dates: 'Feb 19 - Mar 20', gemstone: 'Aquamarine', metal: 'Silver', style: 'Dreamy', blurb: `Imaginative, sensitive, and deeply empathetic, Pisces is drawn to jewelry with a story and soul. Aquamarine, with its calming energy, enhances your intuition and compassion. Dreamy, fluid designs in silver suit your romantic and mystical side. Choose jewelry that feels like a talisman and inspires your dreams. Let your style be a gentle wave of beauty and inspiration.` },
};

const ZODIAC_SIGNS = Object.keys(ZODIAC_DATA);

// SVG icons for each sign (simple, gold)
const ZODIAC_ICONS = {
  Aries: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M12 36C12 22 24 8 36 36" stroke="#bfa76a" strokeWidth="3" strokeLinecap="round"/><path d="M36 36C36 22 24 8 12 36" stroke="#bfa76a" strokeWidth="3" strokeLinecap="round"/></svg>,
  Taurus: <svg width="40" height="40" viewBox="0 0 48 48"><circle cx="24" cy="28" r="10" stroke="#bfa76a" strokeWidth="3"/><path d="M14 14C16 10 32 10 34 14" stroke="#bfa76a" strokeWidth="3" strokeLinecap="round"/></svg>,
  Gemini: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M16 10V38" stroke="#bfa76a" strokeWidth="3"/><path d="M32 10V38" stroke="#bfa76a" strokeWidth="3"/><path d="M12 14C20 18 28 18 36 14" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Cancer: <svg width="40" height="40" viewBox="0 0 48 48"><circle cx="16" cy="32" r="4" stroke="#bfa76a" strokeWidth="3"/><circle cx="32" cy="16" r="4" stroke="#bfa76a" strokeWidth="3"/><path d="M12 32C12 24 36 24 36 16" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Leo: <svg width="40" height="40" viewBox="0 0 48 48"><circle cx="32" cy="16" r="8" stroke="#bfa76a" strokeWidth="3"/><path d="M32 24C32 36 12 36 12 24" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Virgo: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M16 38V10M16 10C20 18 28 18 32 10M32 10V38" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Libra: <svg width="40" height="40" viewBox="0 0 48 48"><rect x="12" y="32" width="24" height="4" rx="2" fill="#bfa76a"/><path d="M24 32C24 24 36 24 36 16" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Scorpio: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M16 10V38M16 38C24 30 32 38 32 10" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Sagittarius: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M12 36L36 12" stroke="#bfa76a" strokeWidth="3"/><path d="M28 12H36V20" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Capricorn: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M16 10V38M16 38C24 30 32 38 32 10" stroke="#bfa76a" strokeWidth="3"/><circle cx="32" cy="38" r="4" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Aquarius: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M12 20C16 16 32 16 36 20" stroke="#bfa76a" strokeWidth="3"/><path d="M12 28C16 24 32 24 36 28" stroke="#bfa76a" strokeWidth="3"/></svg>,
  Pisces: <svg width="40" height="40" viewBox="0 0 48 48"><path d="M12 24C20 16 28 32 36 24" stroke="#bfa76a" strokeWidth="3"/><circle cx="12" cy="24" r="4" stroke="#bfa76a" strokeWidth="3"/><circle cx="36" cy="24" r="4" stroke="#bfa76a" strokeWidth="3"/></svg>,
};

function getZodiacByDate(dateStr) {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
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

const HoroscopeTip = ({ sign }) => {
  const tips = [
    `Today, trust your intuition and let your jewelry reflect your mood.`,
    `Lucky color: Gold. Wear your birthstone for extra confidence.`,
    `A new opportunity is on the horizon—shine bright!`,
    `Let your style speak for you today.`,
    `Gemstone of the day: ${ZODIAC_DATA[sign]?.gemstone || 'Diamond'}`,
  ];
  const [tip, setTip] = useState(tips[Math.floor(Math.random() * tips.length)]);
  useEffect(() => {
    setTip(tips[Math.floor(Math.random() * tips.length)]);
  }, [sign]);
  return (
    <div className="zodiac-tip-advanced">
      <span className="zodiac-tip-label">Horoscope Tip:</span> {tip}
      <button className="zodiac-tip-btn">Shop This Vibe</button>
    </div>
  );
};

const ProductCard = ({ product, onView }) => (
  <div className="zodiac-product-card">
    <img src={product.images?.[0] || product.image || 'https://placehold.co/400x400?text=No+Image'} alt={product.title} className="zodiac-product-img" />
    <div className="zodiac-product-info">
      <div className="zodiac-product-title">{product.title}</div>
      <div className="zodiac-product-gem">{product.stones || product.gemstone}</div>
      <div className="zodiac-product-price">₹{Number(product.price).toLocaleString()}</div>
      <button className="zodiac-product-btn" onClick={() => onView(product)}>View Product</button>
    </div>
  </div>
);

const RecommendationPanel = ({ sign, products, onViewProduct }) => {
  if (!sign) return null;
  const data = ZODIAC_DATA[sign];
  return (
    <div className="zodiac-recommendation-panel">
      <div className="zodiac-recommendation-header">
        <span className="zodiac-recommendation-icon">{ZODIAC_ICONS[sign]}</span>
        <span className="zodiac-recommendation-sign">{sign}</span>
        <span className="zodiac-recommendation-dates">({data.dates})</span>
      </div>
      <div className="zodiac-recommendation-details">
        <div><b>Gemstone:</b> {data.gemstone}</div>
        <div><b>Metal:</b> {data.metal}</div>
        <div><b>Style:</b> {data.style}</div>
        <div className="zodiac-recommendation-blurb">{data.blurb}</div>
      </div>
      <div className="zodiac-recommendation-products">
        {products.length === 0 && <div className="zodiac-no-products">No matching products found.</div>}
        {products.map(product => (
          <ProductCard key={product.id} product={product} onView={onViewProduct} />
        ))}
      </div>
      <button className="zodiac-explore-btn">Explore Full {sign} Collection</button>
    </div>
  );
};

const ZodiacGrid = ({ selected, onSelect, scrollToRef }) => (
  <div className="zodiac-grid-advanced">
    {ZODIAC_SIGNS.map((sign, idx) => (
      <div
        key={sign}
        className={`zodiac-card-advanced${selected === sign ? ' selected' : ''}`}
        onClick={() => onSelect(sign)}
        ref={selected === sign ? scrollToRef : null}
        style={{ animationDelay: `${idx * 0.04}s` }}
      >
        <div className="zodiac-icon-advanced">{ZODIAC_ICONS[sign]}</div>
        <div className="zodiac-name-advanced">{sign}</div>
        <div className="zodiac-date-advanced">{ZODIAC_DATA[sign].dates}</div>
      </div>
    ))}
  </div>
);

const BirthdateInput = ({ onDetect }) => {
  const [birthDate, setBirthDate] = useState('');
  return (
    <div className="zodiac-birthdate-row-advanced">
      <label htmlFor="birthdate-advanced" className="zodiac-birthdate-label-advanced">Enter your birth date:</label>
      <input
        type="date"
        id="birthdate-advanced"
        className="zodiac-birthdate-input-advanced"
        value={birthDate}
        onChange={e => {
          setBirthDate(e.target.value);
          if (e.target.value) {
            const sign = getZodiacByDate(e.target.value);
            if (sign) onDetect(sign);
          }
        }}
      />
    </div>
  );
};

const ZodiacDiscovery = () => {
  const [selected, setSelected] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const scrollToRef = useRef(null);

  // Fetch all products on mount
  useEffect(() => {
    setLoading(true);
    productAPI.getAllProducts().then(data => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  // Scroll to selected zodiac card
  useEffect(() => {
    if (scrollToRef.current) {
      scrollToRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selected]);

  // Filter products for the selected sign
  const getRecommendedProducts = () => {
    if (!selected) return [];
    const { gemstone, metal, style } = ZODIAC_DATA[selected];
    // Match by gemstone, metal, or style (case-insensitive)
    return products.filter(p => {
      const matchGem = p.stones && p.stones.toLowerCase().includes(gemstone.toLowerCase());
      const matchMetal = p.plating && p.plating.toLowerCase().includes(metal.toLowerCase());
      const matchStyle = p.title && p.title.toLowerCase().includes(style.toLowerCase());
      return matchGem || matchMetal || matchStyle;
    }).slice(0, 3);
  };

  return (
    <section className="zodiac-section-advanced">
      <div className="zodiac-title-group-advanced">
        <h2 className="zodiac-title-advanced">Discover Jewelry by Your Zodiac</h2>
        <p className="zodiac-subtitle-advanced">Find your perfect piece by sign or birthdate</p>
        <p className="zodiac-intro-advanced">
          Astrology and jewelry have been intertwined for centuries—your zodiac sign can reveal gemstones and styles that amplify your strengths, attract good fortune, and express your unique personality. Select your sign or enter your birthdate to see a personalized curation of luxury jewelry, handpicked for your cosmic energy. Explore, be inspired, and let your stars shine through every piece you wear.
        </p>
      </div>
      <BirthdateInput onDetect={setSelected} />
      <ZodiacGrid selected={selected} onSelect={setSelected} scrollToRef={scrollToRef} />
      <RecommendationPanel
        sign={selected}
        products={getRecommendedProducts()}
        onViewProduct={setViewProduct}
      />
      {selected && <HoroscopeTip sign={selected} />}
      {/* Modal for product view (optional, not implemented here) */}
    </section>
  );
};

export default ZodiacDiscovery; 