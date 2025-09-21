import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { AuctionProvider } from './context/AuctionContext';
import { AboutProvider } from './context/AboutContext';
import { ContactsProvider } from './context/ContactsContext';
import visitorTracker from './utils/visitorTracking';
import LandingPage2 from './components/LandingPage/LandingPage2/LandingPage2';
import LandingPage1 from './components/LandingPage/LandingPage1/LandingPage1';
import UnifiedLandingPage from './components/LandingPage/UnifiedLandingPage';
import About from './components/About/About';
import Contacts from './components/Contacts/Contacts';
import Auction from './components/Auctions/Auction';
import Blogs from './components/Blogs/Blogs';
import Collections from './components/Collections/Collections';
import Navbar from './components/Navbar/Navbar';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import LegalDocument from './components/Legal/LegalDocument';
import AdminLayout from './components/Admin/AdminLayout/adminLayout';
import { AdminAuthProvider } from './context/AdminAuthContext';
import ProtectedAdminRoute from './components/Admin/ProtectedAdminRoute/ProtectedAdminRoute';
import Buys from './components/Collections/Buys/Buys';
import Profile from './components/Profile/Profile';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import TestAuth from './components/TestAuth/TestAuth';
import AuthTest from './components/TestAuth/AuthTest';
import Checkout from './components/Cards/Checkout';
import AuctionProduct from './components/Auctions/AuctionProduct/AuctionProduct';
import BidderRegistration from './components/Auctions/Registration';
import LandingPageContainer from './components/LandingPage/LandingPageContainer';
import OrderHistory from './components/Profile/OrderHistory';

const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
    },
    secondary: {
      main: '#764ba2',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
  },
});

function OrderSuccess() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem' }}>
      <h1>Thank you for your order!</h1>
      <p>Your order has been placed successfully.</p>
      <a href="#/order-history" style={{
        display: 'inline-block',
        marginTop: '2rem',
        padding: '0.75rem 2rem',
        background: 'linear-gradient(135deg, #D7BB89 0%, #F5E6D3 100%)',
        color: '#1a1a1a',
        border: 'none',
        borderRadius: '50px',
        fontFamily: 'Open Sans, sans-serif',
        fontSize: '1rem',
        fontWeight: 600,
        textDecoration: 'none',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        boxShadow: '0 8px 25px rgba(215, 187, 137, 0.15)',
        transition: 'all 0.3s ease',
        cursor: 'pointer'
      }}>
        View Your Order History
      </a>
    </div>
  );
}

// Create a wrapper component to handle conditional Navbar rendering
const AppContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    // Check if the browser URL contains /admin but React Router is at /
    const browserPath = window.location.pathname;
    
    if (browserPath.includes('/admin') && !location.pathname.startsWith('/admin')) {
      navigate('/admin', { replace: true });
    }
  }, [navigate, location.pathname]);

  useEffect(() => {
    // Start visitor tracking when app loads
    visitorTracker.startTracking();

    // Update page tracking on route changes
    visitorTracker.updatePage();

    // Cleanup on unmount
    return () => {
      visitorTracker.stopTracking();
    };
  }, [location.pathname]);

  return (
    <>
      {!isAdminRoute && <Navbar />}
      <Routes>
        <Route path="/" element={<UnifiedLandingPage />} />
        <Route path="/home" element={<LandingPage2 />} />
        <Route path="/about" element={<About />} />
        <Route path="/landing1" element={<LandingPage1 />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/blogs" element={<Blogs/>}/>
        <Route path="/auctions" element={<Auction />} />
        <Route path="/auctions/:id" element={<AuctionProduct />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/buys" element={<Buys />} />
        <Route path="/checkout" element={<Checkout />} />
        
        {/* Authentication routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Protected routes */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        
        {/* Test route */}
        <Route path="/test-auth" element={<AuthTest />} />
        <Route path="/auth-test" element={<AuthTest />} />
        
        {/* Legal routes */}
        <Route path="/legal/terms" element={<LegalDocument />} />
        <Route path="/legal/privacy" element={<LegalDocument />} />
        <Route path="/legal/refund" element={<LegalDocument />} />
        <Route path="/legal/refund-cancellation" element={<LegalDocument />} />
        <Route path="/legal/auction-terms" element={<LegalDocument />} />
        <Route path="/legal/shipping-return" element={<LegalDocument />} />
        
        {/* Admin routes */}
        <Route path="/admin/*" element={
          <AdminAuthProvider>
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          </AdminAuthProvider>
        } />
        
        {/* New route */}
        <Route path="/order-success" element={<OrderSuccess />} />
        
        {/* Auction registration route */}
        <Route path="/auction-registration/:auctionId" element={<BidderRegistration />} />

        <Route path="/order-history" element={<OrderHistory />} />
        <Route path="/orders" element={<OrderHistory />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <CartProvider>
          <AuctionProvider>
            <AboutProvider>
              <ContactsProvider>
                <ThemeProvider theme={theme}>
                  <Router>
                    <div className="App">
                      <AppContent />
                    </div>
                  </Router>
                </ThemeProvider>
              </ContactsProvider>
            </AboutProvider>
          </AuctionProvider>
        </CartProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App; 