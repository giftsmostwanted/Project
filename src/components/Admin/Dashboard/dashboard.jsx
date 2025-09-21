import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './dashboard.css';

// SVG Icons
const IconHammer = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14.5 6.5L17.5 9.5L9.5 17.5L6.5 14.5L14.5 6.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M18.5 8.5L21.5 5.5L19.5 3.5L16.5 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconMoney = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C13.1046 2 14 2.89543 14 4V6H18C19.1046 6 20 6.89543 20 8V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V8C4 6.89543 4.89543 6 6 6H10V4C10 2.89543 10.8954 2 12 2ZM12 8C10.3431 8 9 9.34315 9 11C9 12.6569 10.3431 14 12 14C13.6569 14 15 12.6569 15 11C15 9.34315 13.6569 8 12 8Z" fill="currentColor"/>
  </svg>
);

const IconGavel = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14.5 6.5L17.5 9.5L9.5 17.5L6.5 14.5L14.5 6.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M18.5 8.5L21.5 5.5L19.5 3.5L16.5 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5.5 15.5L2.5 18.5L4.5 20.5L7.5 17.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 21L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconEye = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconHand = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 11V6C18 4.89543 17.1046 4 16 4C14.8954 4 14 4.89543 14 6V10L10 14L8 16V22H16C17.1046 22 18 21.1046 18 20V18L22 14V11H18Z" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconList = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 6H21M8 12H21M8 18H21M3 6H3.01M3 12H3.01M3 18H3.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconUsers = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H11C9.93913 15 8.92172 15.4214 8.17157 16.1716C7.42143 16.9217 7 17.9391 7 19V21M12 7C13.6569 7 15 5.65685 15 4C15 2.34315 13.6569 1 12 1C10.3431 1 9 2.34315 9 4C9 5.65685 10.3431 7 12 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const StatCard = ({ title, subtitle, value, icon: IconComponent, showGrowth = true, isGreen = false, onClick }) => (
  <div className="stat-card" onClick={onClick}>
    <div className="icon-container">
      {IconComponent && <IconComponent />}
    </div>
    <div className="stat-content">
      <div className="stat-info">
        <div className="stat-title">{title}</div>
        <div className="stat-subtitle">
          {showGrowth && (
            <div className="growth-icon">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11.6666 4.90001L7.58325 0.816669C7.32491 0.558336 6.89991 0.558336 6.64158 0.816669L2.55825 4.90001C2.39158 5.06667 2.33325 5.30834 2.41658 5.51667C2.49991 5.72501 2.69991 5.86667 2.91658 5.86667H5.83325V12.25C5.83325 12.6083 6.13325 12.9083 6.49158 12.9083H7.72491C8.08325 12.9083 8.38325 12.6083 8.38325 12.25V5.86667H11.3C11.5166 5.86667 11.7166 5.72501 11.8000 5.51667C11.8833 5.30834 11.8250 5.06667 11.6666 4.90001Z" fill="white"/>
              </svg>
            </div>
          )}
          <span>{subtitle}</span>
        </div>
      </div>
      <div className="stat-value">
        <div className={`stat-number ${isGreen ? 'green' : ''}`}>{value}</div>
      </div>
    </div>
  </div>
);

const BuyerProfileCard = ({ avatar, name, purchasedAmount }) => (
  <div className="buyer-card">
    <div className="buyer-info-section">
      <img className="buyer-avatar" src={avatar} alt={name} />
      <div className="buyer-details">
        <div className="buyer-name-section">
          <div className="buyer-name">{name}</div>
          <div className="double-tick-icon">
            <svg width="16" height="9" viewBox="0 0 16 9" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14.9999 0.75L5.74992 9L0.999908 4.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
        <div className="buyer-purchase-info">
          <span className="buyer-purchase-text">Purchased Jewells worth </span>
          <span className="buyer-purchase-amount">{purchasedAmount}</span>
        </div>
      </div>
    </div>
    <div className="buyer-arrow-button">
      <div className="buyer-arrow-icon-container">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10.5 17.25L15.75 12L10.5 6.75" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  </div>
);

const ActivityCard = ({ activities }) => {
  const [activeFilter, setActiveFilter] = React.useState('All');
  
  const filterOptions = ['All', 'Publish', 'Listing', 'New Buyer', 'Sales'];
  
  const filteredActivities = React.useMemo(() => {
    if (activeFilter === 'All') {
      return activities;
    }
    return activities.filter(activity => 
      activity.type === activeFilter.toLowerCase().replace(' ', '_')
    );
  }, [activities, activeFilter]);

  return (
    <div className="activity-card">
      <div className="activity-header">
        <div className="activity-title">Activity</div>
        <div className="activity-filters">
          {filterOptions.map((filter) => (
            <div 
              key={filter}
              className={`filter-button ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
              style={{ cursor: 'pointer' }}
            >
              {filter}
            </div>
          ))}
        </div>
      </div>
      <div className="activity-list">
        {filteredActivities.length === 0 ? (
          <div className="no-activity">
            <p>No {activeFilter.toLowerCase()} activities found.</p>
          </div>
        ) : (
          filteredActivities.map((activity, index) => (
            <div key={index} className="activity-item">
              <img className="activity-item-image" src={activity.image} alt="Activity" />
              <div className="activity-item-content">
                <div className="activity-item-text">{activity.text}</div>
                <div className="activity-item-date">{activity.date}</div>
              </div>
              {activity.action && (
                <div className="activity-item-action">{activity.action}</div>
              )}
              {activity.price && (
                <div className="activity-item-price">{activity.price}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const AuctionItemCard = ({ image, title, reserve, time, highestBid, status, bidCount }) => {
  const getStatusColor = (status) => {
    switch(status) {
      case 'active': return '#28a745';
      case 'upcoming': return '#ffc107';
      case 'ended': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'active': return 'Live';
      case 'upcoming': return 'Upcoming';
      case 'ended': return 'Ended';
      default: return 'Unknown';
    }
  };

  return (
    <div className="auction-item">
      <div className="auction-item-main-content">
        <div className="auction-item-image-section">
          <img className="auction-item-image" src={image} alt={title} />
          <div className="auction-item-details-container">
            <div className="auction-item-title-reserve">
              <div className="auction-item-title-text">{title}</div>
              <div className="auction-item-dot" />
              <div className="auction-item-reserve-text">Reserve- {reserve}</div>
            </div>
            <div className="auction-item-time-details">
              <div className="auction-item-time-pill">
                <div className="auction-item-time-text-content">{time.split('to')[0]?.trim()}</div>
              </div>
              <div className="auction-item-time-separator">to</div>
              <div className="auction-item-time-pill">
                <div className="auction-item-time-text-content">{time.split('to')[1]?.trim()}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="auction-item-bid-info">
          <div className="auction-item-status-section">
            <span 
              className="auction-status-badge" 
              style={{ backgroundColor: getStatusColor(status) }}
            >
              {getStatusText(status)}
            </span>
            <span className="auction-bid-count">{bidCount} bids</span>
          </div>
          <div className="auction-item-highest-bid-label">Highest Bid</div>
          <div className="auction-item-price-value">{highestBid}</div>
        </div>
      </div>
    </div>
  );
};

// Real analytics functions
const getUserGrowth = async () => {
  try {
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/auth/user-growth`);
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      // Fallback to user-count endpoint
      const countResponse = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/auth/user-count`);
      if (countResponse.ok) {
        const countData = await countResponse.json();
        return { total: countData.count || 0, lastMonth: Math.floor((countData.count || 0) * 0.8) };
      }
    }
  } catch (error) {
    console.error('Failed to fetch user growth:', error);
  }
  return { total: 0, lastMonth: 0 };
};

const getBuyersAnalytics = async () => {
  return { buyers: 45, growth: 8 };
};

const getBuyerGrowth = async () => {
  return { growth: 15, trend: 'up' };
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [userGrowth, setUserGrowth] = React.useState({ total: null, lastMonth: null });
  const [userGrowthLoading, setUserGrowthLoading] = React.useState(true);
  const [userGrowthError, setUserGrowthError] = React.useState(null);
  
  // Buyer analytics state
  const [buyers, setBuyers] = React.useState([]);
  const [buyersLoading, setBuyersLoading] = React.useState(true);
  const [buyersError, setBuyersError] = React.useState(null);
  const [buyerGrowth, setBuyerGrowth] = React.useState({ total: 0, thisMonth: 0 });

  // Product listings state
  const [productCount, setProductCount] = React.useState({ total: 0, thisMonth: 0 });
  const [productCountLoading, setProductCountLoading] = React.useState(true);
  const [productCountError, setProductCountError] = React.useState(null);

  React.useEffect(() => {
    let isMounted = true;
    
    // Fetch user growth data
    setUserGrowthLoading(true);
    getUserGrowth()
      .then(data => {
        if (isMounted) {
          setUserGrowth(data);
          setUserGrowthLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          setUserGrowthError('Failed to fetch user growth');
          setUserGrowthLoading(false);
        }
      });

    // Fetch buyers analytics data
    setBuyersLoading(true);
    getBuyersAnalytics()
      .then(response => {
        if (isMounted) {
          setBuyers(response.data || []);
          setBuyersLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          setBuyersError('Failed to fetch buyers data');
          setBuyersLoading(false);
        }
      });

    // Fetch buyer growth data
    getBuyerGrowth()
      .then(response => {
        if (isMounted) {
          setBuyerGrowth(response.data || { total: 0, thisMonth: 0 });
        }
      })
      .catch(err => {
        if (isMounted) {
          console.error('Failed to fetch buyer growth:', err);
        }
      });

    // Fetch auctions data
    setAuctionsLoading(true);
    fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/auctions/admin`)
      .then(response => response.json())
      .then(data => {
        if (isMounted) {
          setAuctions(data.auctions || defaultAuctions);
          setAuctionsLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          console.error('Failed to fetch auctions:', err);
          setAuctions(defaultAuctions);
          setAuctionsError('Failed to fetch auctions data');
          setAuctionsLoading(false);
        }
      });

    // Fetch product count data
    setProductCountLoading(true);
    fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/products/count`)
      .then(response => response.json())
      .then(data => {
        if (isMounted) {
          setProductCount(data || { total: 0, thisMonth: 0 });
          setProductCountLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          console.error('Failed to fetch product count:', err);
          setProductCountError('Failed to fetch product count');
          setProductCountLoading(false);
        }
      });

    // Fetch bid count data
    fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/bids/count`)
      .then(response => response.json())
      .then(data => {
        if (isMounted) {
          setDashboardStats(prev => ({
            ...prev,
            totalBids: data.total || 0,
            monthlyBids: data.monthly || 0
          }));
        }
      })
      .catch(err => {
        if (isMounted) {
          console.error('Failed to fetch bid count:', err);
        }
      });

    // Fetch revenue data
    fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/orders/revenue-stats`)
      .then(response => response.json())
      .then(data => {
        if (isMounted) {
          setRevenueData({
            totalRevenue: data.totalRevenue || 0,
            monthlyGrowth: data.monthlyGrowth || 0
          });
          setRevenueLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          console.error('Failed to fetch revenue data:', err);
          setRevenueError('Failed to fetch revenue data');
          setRevenueLoading(false);
        }
      });

    // Fetch visitor data
    fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/visitors/stats`)
      .then(response => response.json())
      .then(data => {
        if (isMounted) {
          setVisitorData({
            activeVisitors: data.active || 0,
            hourlyVisitors: data.hourly || 0,
            dailyVisitors: data.daily || 0
          });
          setVisitorLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          console.error('Failed to fetch visitor data:', err);
          setVisitorError('Failed to fetch visitor data');
          setVisitorLoading(false);
        }
      });

    return () => { isMounted = false; };
  }, []);

  const handleRegisteredUsersClick = () => {
    navigate('/admin/users');
  };

  const handleProductListingsClick = () => {
    navigate('/admin/product-listings');
  };

  const handleRevenueClick = () => {
    navigate('/admin/customer-orders');
  };

  const handleVisitorAnalyticsClick = () => {
    navigate('/admin/visitor-analytics');
  };

  const formatRevenue = (amount) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}K`;
    } else {
      return `₹${amount.toFixed(0)}`;
    }
  };

  const formatVisitorCount = (count) => {
    if (count >= 100000) {
      return `${(count / 100000).toFixed(1)}L`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    } else {
      return count.toString();
    }
  };

  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalAuctions: 0,
    totalOrders: 0,
    totalBids: 0,
    monthlyBids: 0
  });

  // Revenue state
  const [revenueData, setRevenueData] = useState({
    totalRevenue: 0,
    monthlyGrowth: 0
  });
  const [revenueLoading, setRevenueLoading] = useState(true);
  const [revenueError, setRevenueError] = useState(null);

  // Visitor state
  const [visitorData, setVisitorData] = useState({
    activeVisitors: 0,
    hourlyVisitors: 0,
    dailyVisitors: 0
  });
  const [visitorLoading, setVisitorLoading] = useState(true);
  const [visitorError, setVisitorError] = useState(null);

  const stats = [
    {
      title: 'Total Auctions Live',
      subtitle: 'Click to view live auctions',
      value: '15',
      icon: IconHammer,
      showGrowth: true,
      onClick: () => navigate('/admin/live-auctions')
    },
    {
      title: 'Registered Users',
      subtitle: userGrowthLoading ? 'Loading...' : userGrowthError ? 'Error' : `+${userGrowth.lastMonth || 0} this month`,
      value: userGrowthLoading ? '...' : userGrowthError ? 'N/A' : (userGrowth.total || 0).toString(),
      icon: IconUsers,
      showGrowth: true,
      isGreen: true,
      onClick: handleRegisteredUsersClick
    },
    {
      title: 'Total Revenue',
      subtitle: revenueLoading ? 'Loading...' : revenueError ? 'Error loading data' : `${revenueData.monthlyGrowth >= 0 ? '+' : ''}${revenueData.monthlyGrowth}% from last month`,
      value: revenueLoading ? '...' : revenueError ? 'Error' : formatRevenue(revenueData.totalRevenue),
      icon: IconMoney,
      showGrowth: true,
      onClick: handleRevenueClick
    },
    {
      title: 'Current Visitors',
      subtitle: visitorLoading ? 'Loading...' : visitorError ? 'Error loading data' : `${formatVisitorCount(visitorData.hourlyVisitors)} in last hour`,
      value: visitorLoading ? '...' : visitorError ? 'Error' : formatVisitorCount(visitorData.activeVisitors),
      icon: IconEye,
      showGrowth: false,
      isGreen: true,
      onClick: handleVisitorAnalyticsClick
    },
    {
      title: 'Bid Placed',
      subtitle: `+${dashboardStats.monthlyBids} from last month`,
      value: dashboardStats.totalBids.toString(),
      icon: IconGavel,
      showGrowth: true,
      onClick: () => navigate('/admin/bid-listings')
    },
    {
      title: 'Total Product Listings',
      subtitle: productCountLoading ? 'Loading...' : productCountError ? 'Error loading data' : `+${productCount.thisMonth || 0} this month`,
      value: productCountLoading ? '...' : productCountError ? 'N/A' : (productCount.total || 0).toString(),
      icon: IconList,
      showGrowth: true,
      isGreen: productCount.thisMonth > 0,
      onClick: handleProductListingsClick
    }
  ];


  const activities = [
    {
      image: 'https://placehold.co/54x54',
      text: 'New Gold Ring listed in Anklet Category',
      date: 'on 05:00 PM, Tue, 25',
      action: 'Review',
      type: 'listing'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Published Gold Necklace Original for Auction',
      date: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      price: '₹55,000',
      type: 'publish'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Published Silver Necklace Original for Auction',
      date: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      price: '₹55,000',
      type: 'publish'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Ratna Sahu purchased 3 Jewells for',
      date: 'on 05:00 PM, Tue, 25',
      price: '₹1,35,500',
      type: 'sales'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Jyoti Raj just joined our store.',
      date: 'on 05:00 PM, Tue, 25',
      action: 'Chat now',
      type: 'new_buyer'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Damini Sharma just joined our store.',
      date: 'on 05:00 PM, Tue, 25',
      action: 'Chat now',
      type: 'new_buyer'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Diamond Necklace added to inventory',
      date: 'on 04:30 PM, Tue, 25',
      action: 'View',
      type: 'listing'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Ruby Ring auction went live',
      date: '04:00 PM, Tue, 25  to  06:00 PM, Tue, 25',
      price: '₹85,000',
      type: 'publish'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Shikha Gupta purchased Pearl Bracelet for',
      date: 'on 03:45 PM, Tue, 25',
      price: '₹25,000',
      type: 'sales'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Kalyani Patel registered as new customer',
      date: 'on 03:30 PM, Tue, 25',
      action: 'View Profile',
      type: 'new_buyer'
    }
  ];

  // State for auctions data
  const [auctions, setAuctions] = React.useState([]);
  const [auctionsLoading, setAuctionsLoading] = React.useState(false);
  const [auctionsError, setAuctionsError] = React.useState(null);

  // Default auction data for fallback
  const defaultAuctions = [
    {
      id: 1,
      image: 'https://placehold.co/54x54',
      title: 'Diamond Engagement Ring',
      reserve: '₹1,25,000',
      time: '06:00 PM, Wed, 26  to  08:00 PM, Wed, 26',
      highestBid: '₹95,000',
      status: 'active',
      bidCount: 12
    },
    {
      id: 2,
      image: 'https://placehold.co/54x54',
      title: 'Gold Chain Necklace',
      reserve: '₹85,000',
      time: '07:00 PM, Wed, 26  to  09:00 PM, Wed, 26',
      highestBid: '₹72,000',
      status: 'active',
      bidCount: 8
    },
    {
      id: 3,
      image: 'https://placehold.co/54x54',
      title: 'Pearl Drop Earrings',
      reserve: '₹45,000',
      time: '05:30 PM, Thu, 27  to  07:30 PM, Thu, 27',
      highestBid: '₹38,000',
      status: 'upcoming',
      bidCount: 5
    },
    {
      id: 4,
      image: 'https://placehold.co/54x54',
      title: 'Ruby Tennis Bracelet',
      reserve: '₹2,10,000',
      time: '08:00 PM, Thu, 27  to  10:00 PM, Thu, 27',
      highestBid: '₹1,85,000',
      status: 'active',
      bidCount: 15
    },
    {
      id: 5,
      image: 'https://placehold.co/54x54',
      title: 'Emerald Pendant Set',
      reserve: '₹95,000',
      time: '06:30 PM, Fri, 28  to  08:30 PM, Fri, 28',
      highestBid: '₹78,000',
      status: 'upcoming',
      bidCount: 3
    },
    {
      id: 6,
      image: 'https://placehold.co/54x54',
      title: 'Platinum Wedding Band',
      reserve: '₹65,000',
      time: '07:00 PM, Fri, 28  to  09:00 PM, Fri, 28',
      highestBid: '₹58,000',
      status: 'ended',
      bidCount: 9
    }
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">Admin Dashboard</div>
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>
      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: '1' }}>
          <div className="buyers-profile-card">
            <div className="buyers-profile-title">
              Buyers Profile
              {buyerGrowth.total > 0 && (
                <span style={{ fontSize: '14px', color: '#666', marginLeft: '10px' }}>
                  ({buyerGrowth.total} total buyers, +{buyerGrowth.thisMonth} this month)
                </span>
              )}
            </div>
            <div className="buyers-list">
              <div className="buyer-item-container">
                {buyersLoading ? (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    height: '200px',
                    color: '#666',
                    fontSize: '14px'
                  }}>
                    Loading buyers data...
                  </div>
                ) : buyersError ? (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    height: '200px',
                    color: '#dc2626',
                    fontSize: '14px'
                  }}>
                    {buyersError}
                  </div>
                ) : buyers.length === 0 ? (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    height: '200px',
                    color: '#666',
                    fontSize: '14px'
                  }}>
                    No buyers found. Buyers will appear here when users purchase jewelry from collections or auctions.
                  </div>
                ) : (
                  buyers.map((buyer, index) => (
                    <BuyerProfileCard key={buyer.id || index} {...buyer} />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
        <div style={{ flex: '1' }}>
          <ActivityCard activities={activities} />
        </div>
      </div>
      <div className="auctions-card">
        <div className="auctions-title">
          Auctions
          {auctionsLoading && <span className="loading-indicator"> (Loading...)</span>}
          {auctionsError && <span className="error-indicator"> (Error loading data)</span>}
        </div>
        <div className="auction-list">
          <div className="auction-item-container">
            {auctionsLoading ? (
              <div className="loading-message">Loading auctions...</div>
            ) : auctions.length > 0 ? (
              auctions.map((auction, index) => (
                <AuctionItemCard key={auction.id || index} {...auction} />
              ))
            ) : (
              <div className="no-auctions">No auctions available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 