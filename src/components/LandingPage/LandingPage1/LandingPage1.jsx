import React, { useEffect, useState } from 'react';
import './LandingPage1.css';
import { auctionImageSrc } from './ImageData';
import Navbar from '../../Navbar/Navbar';
import { landingHeroSectionAPI } from '../../../services/api';
import { imageData } from './ImageData';
import { useNavigate } from 'react-router-dom';
import { auctionAPI } from '../../../services/api';

const LandingPage = ({ onScrollDown }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hero, setHero] = useState({
    title1: '',
    title2: '',
    background_images: [],
    carousel_images: [],
  });
  const [auctionCycleImages, setAuctionCycleImages] = useState([]);
  const [auctionCycleAuctions, setAuctionCycleAuctions] = useState([]); // Store full auction objects
  const [auctionCycleActive, setAuctionCycleActive] = useState(false);
  const [auctionCycleIndex, setAuctionCycleIndex] = useState(0);
  const [auctionTimer, setAuctionTimer] = useState('');

  useEffect(() => {
    async function fetchHero() {
      try {
        const data = await landingHeroSectionAPI.get();
        setHero({
          title1: data.title1 || '',
          title2: data.title2 || '',
          background_images: Array.isArray(data.background_images) ? data.background_images : [],
          carousel_images: Array.isArray(data.carousel_images) ? data.carousel_images : [],
        });
      } catch (err) {
        setError('Failed to load hero section');
      }
    }
    fetchHero();
  }, []);

  // Fetch live auction images and timer info for landing page
  useEffect(() => {
    async function fetchLandingAuctions() {
      try {
        const auctions = await auctionAPI.getLandingLiveAuctions();
        console.log('Landing live auctions:', auctions); // DEBUG
        // Use the first available non-empty image from the images array for each product
        const imgs = auctions.map(item => {
          if (Array.isArray(item.images)) {
            const firstValid = item.images.find(img => !!img && typeof img === 'string' && img.trim() !== '');
            return firstValid || null;
          }
          return null;
        }).filter(Boolean);
        console.log('Images used for cycle:', imgs); // DEBUG
        setAuctionCycleImages(imgs);
        setAuctionCycleAuctions(auctions);
        setAuctionCycleActive(imgs.length > 0);
        setAuctionCycleIndex(0);
      } catch (err) {
        setAuctionCycleImages([]);
        setAuctionCycleAuctions([]);
        setAuctionCycleActive(false);
        setAuctionCycleIndex(0);
      }
    }
    // Use requestIdleCallback for better performance
    if (window.requestIdleCallback) {
      requestIdleCallback(fetchLandingAuctions);
    } else {
      setTimeout(fetchLandingAuctions, 100);
    }
    const interval = setInterval(fetchLandingAuctions, 60000); // Reduced polling to 60s
    return () => clearInterval(interval);
  }, []);

  // Timer update logic for current product
  function updateAuctionTimerForIndex(idx) {
    if (!auctionCycleAuctions[idx] || !auctionCycleAuctions[idx].end_date) {
      setAuctionTimer('No live auction');
      return;
    }
    const end = auctionCycleAuctions[idx].end_date;
    const endTime = new Date(end).getTime();
    const now = Date.now();
    let diff = endTime - now;
    if (diff <= 0) return setAuctionTimer('Auction ended');
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * 1000 * 60 * 60 * 24;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * 1000 * 60 * 60;
    const minutes = Math.floor(diff / (1000 * 60));
    diff -= minutes * 1000 * 60;
    const seconds = Math.floor(diff / 1000);
    setAuctionTimer(
      `${days > 0 ? days + 'd ' : ''}${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`
    );
  }

  // Cycle images and update timer for each product
  useEffect(() => {
    if (!auctionCycleActive || auctionCycleImages.length === 0) return;
    // Set timer for the first product
    updateAuctionTimerForIndex(0);
    setAuctionCycleIndex(0);
    let idx = 0;
    const imageInterval = setInterval(() => {
      idx = (idx + 1) % auctionCycleImages.length;
      setAuctionCycleIndex(idx);
    }, 10000); // Change image every 10 seconds
    return () => clearInterval(imageInterval);
  }, [auctionCycleActive, auctionCycleImages]);

  // Update timer every second for the current product
  useEffect(() => {
    if (!auctionCycleActive || auctionCycleImages.length === 0) return;
    updateAuctionTimerForIndex(auctionCycleIndex);
    const timerInterval = setInterval(() => {
      updateAuctionTimerForIndex(auctionCycleIndex);
    }, 1000);
    return () => clearInterval(timerInterval);
  }, [auctionCycleIndex, auctionCycleActive, auctionCycleImages]);

  // Remove blocking loading state
  if (error) return <div className="landing-container-1"><Navbar /><div style={{color:'red'}}>{error}</div></div>;

  return (
    <div className="landing-container-1">
      {/* Navbar */}
      <div className="navbar-wrapper">
        <Navbar />
      </div>

      {/* Background image with lazy loading */}
      <div className="bg-image" style={{ 
        backgroundImage: hero.background_images[0] ? `url(${hero.background_images[0]})` : undefined,
        willChange: 'auto',
        transform: 'translateZ(0)'
      }}></div>

      {/* Carousel images (right side vertical) */}
      <div className="image-container">
        <div className="images-wrapper">
          {hero.carousel_images && hero.carousel_images.length > 0 && hero.carousel_images.map((img, idx) => {
            // Use layout from imageData for first 6 images, repeat or stack for the rest
            const layout = imageData[idx % imageData.length];
            return (
              <img
                key={idx}
                src={img}
                loading="lazy"
                style={{
                  width: layout.width,
                  height: layout.height,
                  left: layout.left,
                  top: layout.top + Math.floor(idx / imageData.length) * 900, // stack next set below
                  position: 'absolute',
                  background: '#D9D9D9',
                  objectFit: 'cover',
                  borderRadius: 8,
                  willChange: 'auto',
                  transform: 'translateZ(0)'
                }}
                alt={`carousel-${idx}`}
              />
            );
          })}
        </div>
      </div>

      {/* Blur overlays */}
      <div className="gold-blur"></div>
      <div className="black-blur"></div>

      {/* Content section */}
      <div className="left-section">
        <div className="headline-container">
          <div className="headline">
            <h1>{hero.title1 || '"Where Every Bid Tells a Story of Elegance"'}</h1>
            <p>{hero.title2 || 'Discover timeless treasures. Bid with confidence. Own luxury.'}</p>
          </div>
        </div>

        <div className="auction-box">
          <div className="auction-info">
            <span>Current Auction Ends in</span>
            <div className="auction-timer">{auctionTimer}</div>
          </div>
          <img
            src={auctionCycleActive && auctionCycleImages.length > 0 ? auctionCycleImages[auctionCycleIndex] : auctionImageSrc}
            alt="auction"
            className="auction-img"
            loading="lazy"
            style={{
              willChange: 'auto',
              transform: 'translateZ(0)'
            }}
          />
        </div>

        <div className="action-buttons">
          <div className="buttons-container">
            <div className="shop-btn-container" onClick={() => navigate('/collections')} style={{cursor:'pointer'}}>
              <div className="text-container">
                <span>Shop Collection</span>
                <div className="icons">→</div>
              </div>
            </div>
            <span>OR</span>
            <div className="ticket-btn-container" onClick={() => {
              if (auctionCycleActive && auctionCycleAuctions.length > 0) {
                const currentAuction = auctionCycleAuctions[auctionCycleIndex];
                if (currentAuction && currentAuction.id) {
                  navigate(`/auctions/${currentAuction.id}`);
                }
              }
            }} style={{ cursor: 'pointer' }}>
              <div className="gradient"></div>
              <div className="content">
                <div className="text">Auction Ticket</div>
                <div className="icons">→</div>
              </div>
            </div>
          </div>
          <p className="bottom-text">Shop our Collection at Fix rate or Book Auction Ticket.</p>
        </div>
      </div>

    </div>
  );
};

export default LandingPage;