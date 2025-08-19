import React, { useState, useRef, useEffect } from 'react';
import './About.css';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import { useAbout } from '../../context/AboutContext';

const About = () => {
  const { aboutData, loading, error } = useAbout();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentWhatWeDoImageIndex, setCurrentWhatWeDoImageIndex] = useState(0);
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);
  const [animatedElements, setAnimatedElements] = useState(new Set());
  const intervalRef = useRef();
  const whatWeDoIntervalRef = useRef();

  // Refs for animation elements
  const aboutHeaderRef = useRef(null);
  const aboutImageRef = useRef(null);
  const ourStoryRef = useRef(null);
  const whatWeDoRef = useRef(null);
  const whyChooseUsRef = useRef(null);
  const achievementsRef = useRef(null);
  const missionValuesRef = useRef(null);
  const teamRef = useRef(null);

  // Auto-rotation for multiple images (every 5s)
  useEffect(() => {
    if (aboutData && aboutData.main_images && Array.isArray(aboutData.main_images) && aboutData.main_images.length > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentImageIndex(prev => (prev + 1) % aboutData.main_images.length);
      }, 5000);
      return () => clearInterval(intervalRef.current);
    }
  }, [aboutData]);

  // Auto-rotation for What We Do images (every 3s, match admin panel)
  useEffect(() => {
    if (
      aboutData &&
      aboutData.what_we_do_images &&
      Array.isArray(aboutData.what_we_do_images) &&
      aboutData.what_we_do_images.length > 1
    ) {
      whatWeDoIntervalRef.current = setInterval(() => {
        setCurrentWhatWeDoImageIndex(prev => (prev + 1) % aboutData.what_we_do_images.length);
      }, 3000); // 3 seconds
      return () => clearInterval(whatWeDoIntervalRef.current);
    }
  }, [aboutData, currentWhatWeDoImageIndex]);

  // Fetch team members
  useEffect(() => {
    fetchTeamMembers();
  }, []);

  // Intersection Observer for animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const elementId = entry.target.dataset.animationId;
          if (elementId) {
            setAnimatedElements(prev => new Set([...prev, elementId]));
          }
        }
      });
    }, observerOptions);

    // Observe all animation elements
    const animationElements = [
      aboutHeaderRef.current,
      aboutImageRef.current,
      ourStoryRef.current,
      whatWeDoRef.current,
      whyChooseUsRef.current,
      achievementsRef.current,
      missionValuesRef.current,
      teamRef.current
    ].filter(Boolean);

    animationElements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      animationElements.forEach((element) => {
        observer.unobserve(element);
      });
    };
  }, [aboutData]);

  const fetchTeamMembers = async () => {
    try {
      setTeamLoading(true);
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/about/team`);
      if (response.ok) {
        const data = await response.json();
        setTeamMembers(data.data || data);
      }
    } catch (error) {
      console.error('Error fetching team members:', error);
    } finally {
      setTeamLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="about-container">
        <div className="navbar-wrapper">
          <Navbar />
        </div>
        <div className="about-content">
          <div style={{ textAlign: 'center', padding: '100px 20px' }}>
            <p>Loading about page...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="about-container">
        <div className="navbar-wrapper">
          <Navbar />
        </div>
        <div className="about-content">
          <div style={{ textAlign: 'center', padding: '100px 20px', color: 'red' }}>
            <p>Error loading about page: {error}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Enhanced default data with more comprehensive content
  const data = aboutData || {
    about_description: "At Silphony Auctions, we believe every gem has a story—and every collector deserves a trusted place to discover it. Founded with a passion for timeless craftsmanship and modern transparency, our platform brings together certified jewelers, independent artisans, and discerning buyers in a secure, real-time auction environment. With over two decades of experience in the jewelry industry, we've created a marketplace where authenticity meets accessibility, where every piece tells a story, and where every bid brings you closer to owning a piece of history.",
    main_image: "https://placehold.co/1282x601",
    main_images: ["https://placehold.co/1282x601"],
    overlay_text: "\"Elegance is the only beauty that never fades\"",
    our_story: "Founded in 1999 by two lifelong collectors and gemologists, Lumora Auctions began with a simple idea: to bring trust, beauty, and excitement back to jewelry buying. Frustrated by the lack of transparency in traditional auctions and online marketplaces, our founders created a platform where authenticity meets accessibility.\n\nFrom a small studio in Jaipur to a global network of buyers and certified sellers, we've grown into one of the most trusted names in online jewelry auctions. Our journey has been guided by a commitment to excellence, a passion for craftsmanship, and a dedication to creating meaningful connections between artisans and collectors.\n\nToday, we serve over 50,000 registered users across 25 countries, with a curated collection of over 10,000 unique pieces. Our platform has facilitated over $50 million in successful transactions, earning the trust of both seasoned collectors and first-time buyers alike.",
    what_we_do: "At Lumora, we specialize in curating and auctioning high-quality jewelry from around the world. Whether you're searching for a vintage sapphire ring or selling a family heirloom, we make the process seamless, safe, and stylish. Our platform combines cutting-edge technology with traditional auction expertise to create an unparalleled buying and selling experience.",
    what_we_do_image: "https://placehold.co/470x470",
    what_we_do_images: ["https://placehold.co/470x470"],
    mission_values: "We exist to elevate the way people discover and own jewelry. Our mission is to create a marketplace where beauty, authenticity, and fair value converge, making exceptional pieces accessible to discerning collectors worldwide.\n\nOur guiding values are:\n🔍 Transparency in every transaction\n💎 Respect for craftsmanship & heritage\n📦 Responsible sourcing & sustainability\n🧠 Innovation in auction technology\n🤝 Community built on trust\n✨ Excellence in customer experience",
    team_description: "Our team combines decades of experience in gemology, luxury retail, and digital innovation. Each member brings a unique perspective and expertise to create an exceptional auction experience. From certified gemologists to technology experts, our diverse team ensures that every aspect of your auction experience is handled with care and professionalism."
  };

  // Default team members if API fails
  const defaultTeamMembers = [
    {
      id: 1,
      name: "Sarah Mitchell",
      designation: "Founder & CEO",
      quote: "Every piece of jewelry has a story waiting to be discovered.",
      image: "https://placehold.co/275x237"
    },
    {
      id: 2,
      name: "David Chen",
      designation: "Chief Gemologist",
      quote: "Authenticity is not just about certification, it's about trust.",
      image: "https://placehold.co/275x237"
    },
    {
      id: 3,
      name: "Maria Rodriguez",
      designation: "Head of Operations",
      quote: "We bridge the gap between tradition and innovation.",
      image: "https://placehold.co/275x237"
    },
    {
      id: 4,
      name: "James Thompson",
      designation: "Technology Director",
      quote: "Technology should enhance, not replace, the human touch.",
      image: "https://placehold.co/275x237"
    }
  ];

  // Get the main image to display (current image from main_images array or fallback to main_image)
  const mainImages = data.main_images && Array.isArray(data.main_images) ? data.main_images : [];
  const hasMultipleImages = mainImages.length > 1;
  const displayImage = hasMultipleImages 
    ? mainImages[currentImageIndex] 
    : (mainImages.length > 0 ? mainImages[0] : data.main_image);

  // Get the What We Do image to display (current image from what_we_do_images array or fallback to what_we_do_image)
  const whatWeDoImages = data.what_we_do_images && Array.isArray(data.what_we_do_images) ? data.what_we_do_images : [];
  const hasMultipleWhatWeDoImages = whatWeDoImages.length > 1;
  const displayWhatWeDoImage = hasMultipleWhatWeDoImages 
    ? whatWeDoImages[currentWhatWeDoImageIndex] 
    : (whatWeDoImages.length > 0 ? whatWeDoImages[0] : data.what_we_do_image);

  // Use team members from API or fallback to defaults
  const displayTeamMembers = teamMembers.length > 0 ? teamMembers : defaultTeamMembers;

  return (
    <div className="about-container">
      {/* Navbar */}
      <div className="navbar-wrapper">
        <Navbar />
      </div>
      
      <div className="about-content">
        <div 
          ref={aboutHeaderRef}
          data-animation-id="about-header"
          className={`about-header ${animatedElements.has('about-header') ? 'animate-in' : ''}`}
        >
          <div className="about-title">About Us</div>
          <div className="about-description">
            {data.about_description}
          </div>
        </div>
        
        <div 
          ref={aboutImageRef}
          data-animation-id="about-image"
          className={`about-image-container ${animatedElements.has('about-image') ? 'animate-in' : ''}`}
        >
          <img className="about-main-image" src={displayImage} alt="About Us" />
          <div className="image-overlay">
            <div className="overlay-text">{data.overlay_text}</div>
          </div>
          
          {/* Image navigation for multiple images */}
          {hasMultipleImages && (
            <>
              <div className="about-image-counter">
                {currentImageIndex + 1} / {mainImages.length}
              </div>
              <div className="about-image-dots">
                {mainImages.map((_, index) => (
                  <div 
                    key={index}
                    className={`about-image-dot ${currentImageIndex === index ? 'active' : ''}`}
                    onClick={() => setCurrentImageIndex(index)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        
        <div 
          ref={ourStoryRef}
          data-animation-id="our-story"
          className={`our-story-section ${animatedElements.has('our-story') ? 'animate-in' : ''}`}
        >
          <div className="section-title">Our Story</div>
          <div className="gold-accent center-accent"></div>
          <div className="section-description">
            {(data.our_story || '').split('\n').map((line, index, arr) => (
              <React.Fragment key={index}>
                {line}
                {index < arr.length - 1 && <br/>}
              </React.Fragment>
            ))}
          </div>
        </div>
        
        <div 
          ref={whatWeDoRef}
          data-animation-id="what-we-do"
          className={`what-we-do-section ${animatedElements.has('what-we-do') ? 'animate-in' : ''}`}
        >
          <div className="what-we-do-image-container">
            <img className="what-we-do-image" src={displayWhatWeDoImage} alt="What We Do" />
            
            {/* What We Do image navigation for multiple images */}
            {hasMultipleWhatWeDoImages && (
              <>
                <div className="what-we-do-image-dots">
                  {whatWeDoImages.map((_, index) => (
                    <div 
                      key={index}
                      className={`what-we-do-image-dot ${currentWhatWeDoImageIndex === index ? 'active' : ''}`}
                      onClick={() => setCurrentWhatWeDoImageIndex(index)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="what-we-do-content">
            <div className="section-title">What We Do</div>
            <div className="gold-accent"></div>
            <div className="section-description">
              {data.what_we_do}
            </div>
            <ul className="what-we-do-list">
              <li>Real-time auctions with automatic bidding tools</li>
              <li>Verified jewelers & certified gemstones</li>
              <li>Buyer & seller protection policies</li>
              <li>Global shipping with insured logistics</li>
              <li>No listing fees for verified sellers</li>
              <li>Expert appraisal and authentication services</li>
              <li>24/7 customer support and consultation</li>
              <li>Secure payment processing and escrow services</li>
            </ul>
          </div>
        </div>

        {/* Why Choose Us Section */}
        <div 
          ref={whyChooseUsRef}
          data-animation-id="why-choose-us"
          className={`why-choose-us-section ${animatedElements.has('why-choose-us') ? 'animate-in' : ''}`}
        >
          <div className="section-title">Why Choose Us</div>
          <div className="gold-accent center-accent"></div>
          <div className="why-choose-grid">
            <div className="why-choose-item">
              <div className="why-choose-icon">🏆</div>
              <div className="why-choose-title">Trusted Platform</div>
              <div className="why-choose-description">
                Over 20 years of experience in jewelry auctions with a proven track record of successful transactions and satisfied customers.
              </div>
            </div>
            <div className="why-choose-item">
              <div className="why-choose-icon">🔒</div>
              <div className="why-choose-title">Secure Transactions</div>
              <div className="why-choose-description">
                Bank-level security protocols, escrow services, and comprehensive buyer/seller protection policies ensure safe transactions.
              </div>
            </div>
            <div className="why-choose-item">
              <div className="why-choose-icon">💎</div>
              <div className="why-choose-title">Certified Quality</div>
              <div className="why-choose-description">
                Every piece is authenticated by certified gemologists and comes with detailed documentation and certification.
              </div>
            </div>
            <div className="why-choose-item">
              <div className="why-choose-icon">🌍</div>
              <div className="why-choose-title">Global Reach</div>
              <div className="why-choose-description">
                Connect with buyers and sellers from over 25 countries, with seamless international shipping and logistics.
              </div>
            </div>
          </div>
        </div>

        {/* Our Achievements Section */}
        <div 
          ref={achievementsRef}
          data-animation-id="achievements"
          className={`achievements-section ${animatedElements.has('achievements') ? 'animate-in' : ''}`}
        >
          <div className="section-title">Our Achievements</div>
          <div className="gold-accent center-accent"></div>
          <div className="achievements-grid">
            <div className="achievement-item">
              <div className="achievement-number">50,000+</div>
              <div className="achievement-label">Registered Users</div>
            </div>
            <div className="achievement-item">
              <div className="achievement-number">$50M+</div>
              <div className="achievement-label">Total Transactions</div>
            </div>
            <div className="achievement-item">
              <div className="achievement-number">10,000+</div>
              <div className="achievement-label">Unique Pieces</div>
            </div>
            <div className="achievement-item">
              <div className="achievement-number">25</div>
              <div className="achievement-label">Countries Served</div>
            </div>
          </div>
        </div>
        
        <div 
          ref={missionValuesRef}
          data-animation-id="mission-values"
          className={`mission-values-section ${animatedElements.has('mission-values') ? 'animate-in' : ''}`}
        >
          <div className="section-title">Our Mission & Values</div>
          <div className="gold-accent center-accent"></div>
          <div className="section-description">
            {(data.mission_values || '').split('\n').map((line, index, arr) => (
              <React.Fragment key={index}>
                {line}
                {index < arr.length - 1 && <br/>}
              </React.Fragment>
            ))}
          </div>
          <div className="values-container">
            <div className="value-item">
              <div className="value-text">🔍 Transparency in every transaction</div>
            </div>
            <div className="value-item">
              <div className="value-text">💎 Respect for craftsmanship & heritage</div>
            </div>
            <div className="value-item">
              <div className="value-text">📦 Responsible sourcing & sustainability</div>
            </div>
            <div className="value-item">
              <div className="value-text">🧠 Innovation in auction technology</div>
            </div>
            <div className="value-item">
              <div className="value-text">🤝 Community built on trust</div>
            </div>
            <div className="value-item">
              <div className="value-text">✨ Excellence in customer experience</div>
            </div>
          </div>
        </div>
        
        <div 
          ref={teamRef}
          data-animation-id="team"
          className={`team-section ${animatedElements.has('team') ? 'animate-in' : ''}`}
        >
          <div className="section-title">Meet the Team</div>
          <div className="gold-accent center-accent"></div>
          <div className="section-description">
            {data.team_description}
          </div>
          <div className="team-members">
            {teamLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <p>Loading team members...</p>
              </div>
            ) : (
              displayTeamMembers.map((member, index) => (
                <div 
                  key={member.id} 
                  className={`team-member ${animatedElements.has('team') ? 'animate-in' : ''}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="member-image-container">
                    <img 
                      className="member-image" 
                      src={member.image || 'https://placehold.co/275x237'} 
                      alt={member.name} 
                    />
                  </div>
                  <div className="member-info">
                    <div className="member-name">{member.name}</div>
                    <div className="member-title">{member.designation}</div>
                    <div className="member-quote">"{member.quote}"</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default About;
