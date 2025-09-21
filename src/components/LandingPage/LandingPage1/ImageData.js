import bgImage from '../../../images/LandingPage/bgimage.png';
import image1 from '../../../images/LandingPage/image1.png';
import image2 from '../../../images/LandingPage/image2.png';
import image3 from '../../../images/LandingPage/image3.png';
import image4 from '../../../images/LandingPage/image4.png';
import image5 from '../../../images/LandingPage/image5.png';
import image6 from '../../../images/LandingPage/image6.png';

// Image sizes from Figma - Desktop
const imageData = [
  { src: image1, width: 263.72, height: 380.05, left: 0, top: -3.99 },
  { src: image2, width: 263.72, height: 389.30, left: 276.28, top: -80 },
  { src: image3, width: 263.72, height: 371.46, left: 0, top: 392.58 },
  { src: image4, width: 263.72, height: 384.68, left: 276.28, top: 323.18 },
  { src: image5, width: 264, height: 439, left: 276, top: 720 },
  { src: image6, width: 264, height: 520, left: 0, top: 781 }
];

// Responsive image configurations for different screen sizes
const responsiveImageData = {
  // Desktop (1200px+)
  desktop: {
    containerWidth: 540,
    containerHeight: 1800,
    images: [
      { width: 263.72, height: 380.05, left: 0, top: -3.99 },
      { width: 263.72, height: 389.30, left: 276.28, top: -80 },
      { width: 263.72, height: 371.46, left: 0, top: 392.58 },
      { width: 263.72, height: 384.68, left: 276.28, top: 323.18 },
      { width: 264, height: 439, left: 276, top: 720 },
      { width: 264, height: 520, left: 0, top: 781 }
    ]
  },
  
  // Tablet Large (992px - 1199px)
  tabletLarge: {
    containerWidth: 450,
    containerHeight: 1500,
    images: [
      { width: 220, height: 320, left: 0, top: -3 },
      { width: 220, height: 325, left: 230, top: -65 },
      { width: 220, height: 310, left: 0, top: 330 },
      { width: 220, height: 320, left: 230, top: 270 },
      { width: 220, height: 365, left: 230, top: 600 },
      { width: 220, height: 435, left: 0, top: 650 }
    ]
  },
  
  // Tablet (768px - 991px)
  tablet: {
    containerWidth: 350,
    containerHeight: 1200,
    images: [
      { width: 170, height: 250, left: 0, top: -2 },
      { width: 170, height: 255, left: 180, top: -50 },
      { width: 170, height: 240, left: 0, top: 260 },
      { width: 170, height: 250, left: 180, top: 215 },
      { width: 170, height: 285, left: 180, top: 475 },
      { width: 170, height: 340, left: 0, top: 510 }
    ]
  },
  
  // Mobile Large (576px - 767px)
  mobileLarge: {
    containerWidth: 350,
    containerHeight: 1100,
    images: [
      { width: 170, height: 240, left: 0, top: -1 },
      { width: 170, height: 245, left: 180, top: -35 },
      { width: 170, height: 235, left: 0, top: 250 },
      { width: 170, height: 240, left: 180, top: 220 },
      { width: 170, height: 265, left: 180, top: 470 },
      { width: 170, height: 310, left: 0, top: 505 }
    ]
  },
  
  // Mobile Small (320px - 575px)
  mobileSmall: {
    containerWidth: 280,
    containerHeight: 900,
    images: [
      { width: 135, height: 190, left: 0, top: -1 },
      { width: 135, height: 195, left: 145, top: -25 },
      { width: 135, height: 185, left: 0, top: 200 },
      { width: 135, height: 190, left: 145, top: 175 },
      { width: 135, height: 215, left: 145, top: 375 },
      { width: 135, height: 260, left: 0, top: 395 }
    ]
  },
  
  // Extra Small (below 320px)
  extraSmall: {
    containerWidth: 240,
    containerHeight: 700,
    images: [
      { width: 115, height: 160, left: 0, top: 0 },
      { width: 115, height: 165, left: 125, top: -20 },
      { width: 115, height: 155, left: 0, top: 170 },
      { width: 115, height: 160, left: 125, top: 150 },
      { width: 115, height: 180, left: 125, top: 320 },
      { width: 115, height: 220, left: 0, top: 335 }
    ]
  }
};

// Helper function to get current screen size configuration
const getCurrentImageConfig = () => {
  if (typeof window === 'undefined') return responsiveImageData.desktop;
  
  const width = window.innerWidth;
  
  if (width >= 1200) return responsiveImageData.desktop;
  if (width >= 992) return responsiveImageData.tabletLarge;
  if (width >= 768) return responsiveImageData.tablet;
  if (width >= 576) return responsiveImageData.mobileLarge;
  if (width >= 320) return responsiveImageData.mobileSmall;
  return responsiveImageData.extraSmall;
};

export const bgImageSrc = bgImage;
export const auctionImageSrc = image1;
export { imageData, responsiveImageData, getCurrentImageConfig };