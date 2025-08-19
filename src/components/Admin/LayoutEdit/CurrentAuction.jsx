import React, { useState, useEffect } from 'react';
import { useAuction } from '../../../context/AuctionContext';
import { auctionAPI } from '../../../services/api';

const CurrentAuction = () => {
  const { getLiveAuctions, loading: auctionLoading, error: auctionError, loadAuctions } = useAuction();
  const [toggleStates, setToggleStates] = useState({});
  const [hoveredId, setHoveredId] = useState(null);
  const [globalToggle, setGlobalToggle] = useState(true); // Default ON
  const [updating, setUpdating] = useState(false);

  // Get the current live auctions ONCE per render
  const liveAuctions = getLiveAuctions();

  // Sync toggleStates with backend show_on_landing_page
  useEffect(() => {
    const toggles = {};
    let allOn = true;
    liveAuctions.forEach(item => {
      toggles[item.id] = !!item.show_on_landing_page;
      if (!item.show_on_landing_page) allOn = false;
    });
    setToggleStates(toggles);
    setGlobalToggle(liveAuctions.length > 0 && allOn);
  }, [liveAuctions]);

  // Toggle individual auction
  const handleToggle = async (id) => {
    setUpdating(true);
    const newState = !toggleStates[id];
    await auctionAPI.setLandingVisibility(id, newState);
    await loadAuctions();
    setUpdating(false);
  };

  // Toggle all auctions
  const handleGlobalToggle = async () => {
    setUpdating(true);
    const newState = !globalToggle;
    await Promise.all(liveAuctions.map(item => auctionAPI.setLandingVisibility(item.id, newState)));
    await loadAuctions();
    setUpdating(false);
  };

  return (
    <div className="section-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 className="section-title" style={{ margin: 0 }}>Current Live Auctions</h2>
        <button
          onClick={handleGlobalToggle}
          disabled={updating}
          style={{
            padding: '8px 18px',
            background: globalToggle ? '#28a745' : '#e53e3e',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            fontWeight: 600,
            cursor: updating ? 'not-allowed' : 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            transition: 'background 0.2s',
            marginLeft: 16
          }}
        >
           Automatically All Current Auction {globalToggle ? 'ON' : 'OFF'}
        </button>
      </div>
      {auctionLoading ? (
        <div>Loading live auctions...</div>
      ) : auctionError ? (
        <div style={{ color: 'red' }}>{auctionError}</div>
      ) : (
        <div>
          {liveAuctions.length === 0 ? (
            <div>No live auctions at the moment.</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {liveAuctions.map(item => (
                <li
                  key={item.id}
                  style={{ marginBottom: 24, padding: 16, border: '1px solid #eee', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 16, position: 'relative', background: hoveredId === item.id ? '#f9f9f9' : '#fff', transition: 'background 0.2s' }}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <img src={item.images && item.images[0] ? item.images[0] : 'https://placehold.co/80x80'} alt={item.title || item.name} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 6 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{item.title || item.name}</div>
                    <div style={{ color: '#666', fontSize: 14 }}>{item.category}</div>
                    <div style={{ color: '#999', fontSize: 13 }}>ID: {item.product_id || item.prod_id || item.id}</div>
                    {/* Show start and end date */}
                    <div style={{ color: '#888', fontSize: 13 }}>
                      Start: {item.start_date ? new Date(item.start_date).toLocaleString() : 'N/A'}<br />
                      End: {item.end_date ? new Date(item.end_date).toLocaleString() : 'N/A'}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 16, color: '#FF4D4D' }}>₹{item.current_price || item.starting_price || item.basePrice}</div>
                  <div style={{ marginLeft: 16, color: '#28a745', fontWeight: 500 }}>LIVE</div>
                  {hoveredId === item.id && (
                    <button
                      onClick={() => handleToggle(item.id)}
                      disabled={updating}
                      style={{
                        position: 'absolute',
                        right: 24,
                        bottom: 16,
                        padding: '8px 18px',
                        background: toggleStates[item.id] ? '#28a745' : '#e53e3e',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        fontWeight: 600,
                        cursor: updating ? 'not-allowed' : 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        transition: 'background 0.2s',
                        zIndex: 2
                      }}
                    >
                      Current Auction {toggleStates[item.id] ? 'ON' : 'OFF'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default CurrentAuction; 