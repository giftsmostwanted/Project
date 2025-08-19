import React from 'react';
import './dashboard.css';
import { getUserGrowth } from '../../../services/api';

// SVG Icons
const IconHammer = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 14L22 17C22.6186 17.3879 23 18.0699 23 18.7842V20C23 21.1046 22.1046 22 21 22H19C17.8954 22 17 21.1046 17 20V18.7842C17 18.0699 17.3814 17.3879 18 17L13 14L8 17L3 14C2.3814 13.6121 2 12.9301 2 12.2158V10.9999C2 9.89539 2.89543 8.99991 4 8.99991H6C7.10457 8.99991 8 9.89539 8 10.9999V12.2158C8 12.9301 7.6186 13.6121 7 14L12 17L17 14Z" fill="red"/>
    <path d="M12 16L17 13L12 10L7 13L12 16Z" fill="red"/>
  </svg>
);

const IconUsers = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H11C9.93913 15 8.92172 15.4214 8.17157 16.1716C7.42143 16.9217 7 17.9391 7 19V21M12 7C13.6569 7 15 5.65685 15 4C15 2.34315 13.6569 1 12 1C10.3431 1 9 2.34315 9 4C9 5.65685 10.3431 7 12 7Z" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconMoney = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M16 4H8C5.79086 4 4 5.79086 4 8V16C4 18.2091 5.79086 20 8 20H16C18.2091 20 20 18.2091 20 16V8C20 5.79086 18.2091 4 16 4Z" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 12C13.1046 12 14 11.1046 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10C10 11.1046 10.8954 12 12 12Z" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 12H7C6.44772 12 6 12.4477 6 13V15C6 15.5523 6.44772 16 7 16H8M16 12H17C17.5523 12 18 12.4477 18 13V15C18 15.5523 17.5523 16 17 16H16" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconEye = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconHand = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 11V6C18 4.89543 17.1046 4 16 4C14.8954 4 14 4.89543 14 6V10L10 14L8 16V22H16C17.1046 22 18 21.1046 18 20V18L22 14V11H18Z" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconList = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11 11H20M11 7H20M11 15H20M4 7H4.01M4 11H4.01M4 15H4.01" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const StatCard = ({ title, subtitle, value, icon: IconComponent, showGrowth = true, isGreen = false }) => (
  <div className="stat-card">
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

const ActivityCard = ({ activities }) => (
  <div className="activity-card">
    <div className="activity-header">
      <div className="activity-title">Activity</div>
      <div className="activity-filters">
        <div className="filter-button active">All</div>
        <div className="filter-button">Publish</div>
        <div className="filter-button">Listing</div>
        <div className="filter-button">New Buyer</div>
        <div className="filter-button">Sales</div>
      </div>
    </div>
    <div className="activity-list">
      {activities.map((activity, index) => (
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
      ))}
    </div>
  </div>
);

const AuctionItemCard = ({ image, title, reserve, time, highestBid }) => (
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
              <div className="auction-item-time-text-content">{time.split('to')[0]}</div>
            </div>
            <div className="auction-item-time-separator">to</div>
            <div className="auction-item-time-pill">
              <div className="auction-item-time-text-content">{time.split('to')[1]}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="auction-item-bid-info">
        <div className="auction-item-highest-bid-label">Highest Bid</div>
        <div className="auction-item-price-value">{highestBid}</div>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [userGrowth, setUserGrowth] = React.useState({ total: null, lastMonth: null });
  const [userGrowthLoading, setUserGrowthLoading] = React.useState(true);
  const [userGrowthError, setUserGrowthError] = React.useState(null);

  React.useEffect(() => {
    let isMounted = true;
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
    return () => { isMounted = false; };
  }, []);

  const stats = [
    {
      title: 'Total Auctions Live',
      subtitle: '-',
      value: '15',
      icon: IconHammer,
      showGrowth: true
    },
    {
      title: 'Registered Users',
      subtitle: userGrowthLoading
        ? 'Loading...'
        : userGrowthError
        ? userGrowthError
        : (userGrowth.lastMonth !== null ? `${userGrowth.lastMonth.toLocaleString()} from last month` : ''),
      value: userGrowthLoading
        ? '...'
        : (userGrowth.total !== null ? userGrowth.total.toLocaleString() : 'N/A'),
      icon: IconUsers,
      showGrowth: true
    },
    {
      title: 'Total Revenue',
      subtitle: '51+ from last month',
      value: '345K',
      icon: IconMoney,
      showGrowth: true
    },
    {
      title: 'Current Visitors',
      subtitle: 'Average 70K visitors',
      value: '88.5k',
      icon: IconEye,
      showGrowth: false,
      isGreen: true
    },
    {
      title: 'Bid Placed',
      subtitle: '+24 from last month',
      value: '154',
      icon: IconHand,
      showGrowth: true
    },
    {
      title: 'Total Listings',
      subtitle: '588 in Inventory',
      value: '155',
      icon: IconList,
      showGrowth: false
    }
  ];

  const buyers = [
    {
      avatar: 'https://placehold.co/54x54',
      name: 'Jyoti Raj',
      purchasedAmount: '₹4,55,565'
    },
    {
      avatar: 'https://placehold.co/54x54',
      name: 'Damini',
      purchasedAmount: '₹4,55,565'
    },
    {
      avatar: 'https://placehold.co/54x54',
      name: 'Shikha',
      purchasedAmount: '₹4,55,565'
    },
    {
      avatar: 'https://placehold.co/54x54',
      name: 'Kalyani',
      purchasedAmount: '₹4,55,565'
    },
    {
      avatar: 'https://placehold.co/54x54',
      name: 'Divya',
      purchasedAmount: '₹4,55,565'
    },
    {
      avatar: 'https://placehold.co/54x54',
      name: 'Deepanshi',
      purchasedAmount: '₹4,55,565'
    }
  ];

  const activities = [
    {
      image: 'https://placehold.co/54x54',
      text: 'New Gold Ring listed in Anklet Category',
      date: 'on 05:00 PM, Tue, 25',
      action: 'Review'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Published Gold Necklace Original for Auction',
      date: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      price: '₹55,000'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Published Silver Necklace Original for Auction',
      date: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      price: '₹55,000'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'Ratna Sahu purchased 3 Jewells for',
      date: 'on 05:00 PM, Tue, 25',
      price: '₹1,35,500'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'A tammanna gupta Just joined our store.',
      date: 'on 05:00 PM, Tue, 25',
      action: 'Chat now'
    },
    {
      image: 'https://placehold.co/54x54',
      text: 'A Tammanna Bhatia just joined our store.',
      date: 'on 05:00 PM, Tue, 25',
      action: 'Chat now'
    }
  ];

  const auctions = [
    {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
    },
    {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
    },   {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
    },   {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
    },   {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
    },   {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
    },   {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
    },
    {
      image: 'https://placehold.co/54x54',
      title: 'Gold Ring',
      reserve: '64,000',
      time: '05:00 PM, Tue, 25  to  07:00 PM, Tue, 25',
      highestBid: '₹55,000'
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
            <div className="buyers-profile-title">Buyers Profile</div>
            <div className="buyers-list">
              <div className="buyer-item-container">
                {buyers.map((buyer, index) => (
                  <BuyerProfileCard key={index} {...buyer} />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div style={{ flex: '1' }}>
          <ActivityCard activities={activities} />
        </div>
      </div>
      <div className="auctions-card">
        <div className="auctions-title">Auctions</div>
        <div className="auction-list">
          <div className="auction-item-container">
            {auctions.map((auction, index) => (
              <AuctionItemCard key={index} {...auction} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 