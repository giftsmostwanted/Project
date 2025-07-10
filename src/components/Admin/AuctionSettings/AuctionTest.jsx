import React from 'react';
import { useAuction } from '../../../context/AuctionContext';

const AuctionTest = () => {
  const { 
    auctionItems, 
    loading, 
    error,
    getLiveAuctions, 
    getScheduledAuctions, 
    getCompletedAuctions, 
    addAuctionItem,
    clearAllAuctions,
    loadAuctions
  } = useAuction();

  const addDummyData = async () => {
    const dummyItems = [
      {
        title: "Vintage Rolex Submariner",
        description: "Classic 1960s Rolex Submariner in excellent condition. Original dial and hands, recently serviced.",
        category: "Watches",
        basePrice: 15000,
        reservePrice: 18000,
        startDate: "2024-12-20T10:00",
        endDate: "2024-12-25T18:00",
        status: "live",
        images: ["https://placehold.co/400x400/0066cc/ffffff?text=Rolex+Submariner"],
        condition: "Excellent",
        location: "Mumbai, India"
      },
      {
        title: "Antique Gold Necklace",
        description: "Beautiful 22K gold necklace with intricate filigree work. Circa 1920s, perfect for special occasions.",
        category: "Jewelry",
        basePrice: 25000,
        reservePrice: 30000,
        startDate: "2024-12-21T14:00",
        endDate: "2024-12-26T20:00",
        status: "scheduled",
        images: ["https://placehold.co/400x400/ffd700/000000?text=Gold+Necklace"],
        condition: "Very Good",
        location: "Delhi, India"
      },
      {
        title: "Rare Indian Stamp Collection",
        description: "Complete collection of Indian postage stamps from 1854-1947. Includes many rare and valuable pieces.",
        category: "Collectibles",
        basePrice: 8000,
        reservePrice: 10000,
        startDate: "2024-12-19T09:00",
        endDate: "2024-12-24T17:00",
        status: "completed",
        images: ["https://placehold.co/400x400/228b22/ffffff?text=Stamp+Collection"],
        condition: "Mint",
        location: "Kolkata, India"
      },
      {
        title: "Modern Art Painting",
        description: "Contemporary abstract painting by renowned Indian artist. Acrylic on canvas, 48x36 inches.",
        category: "Art",
        basePrice: 35000,
        reservePrice: 40000,
        startDate: "2024-12-22T11:00",
        endDate: "2024-12-27T19:00",
        status: "live",
        images: ["https://placehold.co/400x400/ff6347/ffffff?text=Modern+Art"],
        condition: "New",
        location: "Bangalore, India"
      },
      {
        title: "Classic Car - 1965 Mustang",
        description: "Fully restored 1965 Ford Mustang convertible. Original engine, new paint job, perfect interior.",
        category: "Vehicles",
        basePrice: 120000,
        reservePrice: 150000,
        startDate: "2024-12-23T15:00",
        endDate: "2024-12-28T21:00",
        status: "scheduled",
        images: ["https://placehold.co/400x400/8b0000/ffffff?text=1965+Mustang"],
        condition: "Excellent",
        location: "Pune, India"
      },
      {
        title: "Diamond Ring Set",
        description: "Stunning 3-carat diamond ring with matching earrings. 18K white gold setting, GIA certified.",
        category: "Jewelry",
        basePrice: 450000,
        reservePrice: 500000,
        startDate: "2024-12-20T12:00",
        endDate: "2024-12-25T18:00",
        status: "live",
        images: ["https://placehold.co/400x400/00ffff/000000?text=Diamond+Set"],
        condition: "New",
        location: "Chennai, India"
      },
      {
        title: "Vintage Camera Collection",
        description: "Rare collection of vintage cameras including Leica, Hasselblad, and Nikon models from 1950s-1970s.",
        category: "Electronics",
        basePrice: 18000,
        reservePrice: 22000,
        startDate: "2024-12-18T10:00",
        endDate: "2024-12-23T16:00",
        status: "completed",
        images: ["https://placehold.co/400x400/696969/ffffff?text=Vintage+Cameras"],
        condition: "Good",
        location: "Hyderabad, India"
      },
      {
        title: "Antique Furniture Set",
        description: "Beautiful teak wood furniture set from colonial era. Includes dining table, chairs, and sideboard.",
        category: "Furniture",
        basePrice: 75000,
        reservePrice: 90000,
        startDate: "2024-12-24T13:00",
        endDate: "2024-12-29T19:00",
        status: "scheduled",
        images: ["https://placehold.co/400x400/8b4513/ffffff?text=Antique+Furniture"],
        condition: "Very Good",
        location: "Ahmedabad, India"
      }
    ];

    try {
      for (const item of dummyItems) {
        await addAuctionItem(item);
        console.log('Added dummy auction item:', item.title);
      }
      console.log('All dummy data added successfully!');
    } catch (error) {
      console.error('Error adding dummy data:', error);
    }
  };

  const addSingleTestItem = async () => {
    const testItem = {
      title: "Quick Test Item",
      description: "This is a quick test auction item for testing purposes.",
      category: "Test",
      basePrice: 1000,
      reservePrice: 1200,
      startDate: "2024-12-20T10:00",
      endDate: "2024-12-25T18:00",
      status: "live",
      images: ["https://placehold.co/400x400/ff6b6b/ffffff?text=Test+Item"],
      condition: "New",
      location: "Test Location"
    };

    try {
      await addAuctionItem(testItem);
      console.log('Quick test item added:', testItem.title);
    } catch (error) {
      console.error('Error adding quick test item:', error);
    }
  };

  const clearAllData = async () => {
    try {
      await clearAllAuctions();
      console.log('All auction data cleared');
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', background: '#f5f5f5', margin: '20px', borderRadius: '8px' }}>
        <h3>Auction System Test</h3>
        <p>Loading auction data...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', background: '#f5f5f5', margin: '20px', borderRadius: '8px' }}>
      <h3>Auction System Test</h3>
      
      {error && (
        <div style={{ 
          padding: '10px', 
          background: '#fed7d7', 
          color: '#c53030', 
          borderRadius: '4px', 
          marginBottom: '20px' 
        }}>
          Error: {error}
        </div>
      )}
      
      <div style={{ marginBottom: '20px' }}>
        <p><strong>Total Auction Items:</strong> {auctionItems.length}</p>
        <p><strong>Live Auctions:</strong> {getLiveAuctions().length}</p>
        <p><strong>Scheduled Auctions:</strong> {getScheduledAuctions().length}</p>
        <p><strong>Completed Auctions:</strong> {getCompletedAuctions().length}</p>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <h4>All Auction Items:</h4>
        {auctionItems.length > 0 ? (
          <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px', padding: '10px' }}>
            {auctionItems.map((item, index) => (
              <div key={item.id || `item-${index}`} style={{ 
                borderBottom: '1px solid #eee', 
                padding: '8px 0', 
                fontSize: '12px' 
              }}>
                <div style={{ fontWeight: 'bold', color: '#333' }}>
                  {item.title || item.name}
                </div>
                <div style={{ color: '#666', fontSize: '11px' }}>
                  Category: {item.category} | Status: {item.status} | 
                  Current Price: ₹{item.current_price || item.currentBid || item.starting_price} | 
                  Location: {item.location || 'N/A'}
                </div>
                <div style={{ color: '#888', fontSize: '10px', fontStyle: 'italic' }}>
                  {item.description?.substring(0, 80)}...
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#666', fontStyle: 'italic' }}>No auction items found. Add some dummy data to test the system!</p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button 
          onClick={addDummyData}
          style={{
            padding: '10px 20px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Add Dummy Data (8 Items)
        </button>
        
        <button 
          onClick={addSingleTestItem}
          style={{
            padding: '10px 20px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Add Single Test Item
        </button>
        
        <button 
          onClick={loadAuctions}
          style={{
            padding: '10px 20px',
            background: '#38a169',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Refresh Data
        </button>
        
        <button 
          onClick={clearAllData}
          style={{
            padding: '10px 20px',
            background: '#e53e3e',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Clear All Data
        </button>
      </div>

      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666', background: '#f8f9fa', padding: '15px', borderRadius: '4px' }}>
        <h5 style={{ margin: '0 0 10px 0', color: '#333' }}>Dummy Data Includes:</h5>
        <ul style={{ margin: '0', paddingLeft: '20px' }}>
          <li>Vintage Rolex Submariner (Live Auction)</li>
          <li>Antique Gold Necklace (Scheduled)</li>
          <li>Rare Indian Stamp Collection (Completed)</li>
          <li>Modern Art Painting (Live Auction)</li>
          <li>Classic Car - 1965 Mustang (Scheduled)</li>
          <li>Diamond Ring Set (Live Auction)</li>
          <li>Vintage Camera Collection (Completed)</li>
          <li>Antique Furniture Set (Scheduled)</li>
        </ul>
        <p style={{ margin: '10px 0 0 0' }}><strong>Backend Status:</strong> Connected to PostgreSQL database</p>
        <p style={{ margin: '5px 0 0 0' }}><strong>Note:</strong> Check browser console for detailed logs</p>
      </div>
    </div>
  );
};

export default AuctionTest; 