import React, { createContext, useContext, useState, useEffect } from 'react';
import { auctionAPI } from '../services/api';

const AuctionContext = createContext();

export const AuctionProvider = ({ children }) => {
  const [auctionItems, setAuctionItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load data from backend on component mount with delay
  useEffect(() => {
    if (window.requestIdleCallback) {
      requestIdleCallback(loadAuctions);
    } else {
      setTimeout(loadAuctions, 100);
    }
  }, []);

  const loadAuctions = async () => {
    try {
      setError(null);
      const auctions = await auctionAPI.getAllAuctions();
      setAuctionItems(auctions);
      console.log('Loaded auction items from backend:', auctions);
    } catch (error) {
      console.error('Error loading auctions from backend:', error);
      setError('Failed to load auctions');
    }
  };

  const addAuctionItem = async (newItem) => {
    try {
      setError(null);
      const auctionData = {
        title: newItem.title,
        description: newItem.description,
        starting_price: parseFloat(newItem.basePrice),
        current_price: parseFloat(newItem.basePrice),
        reserve_price: newItem.reservePrice ? parseFloat(newItem.reservePrice) : null,
        start_date: newItem.startDate,
        end_date: newItem.endDate,
        status: newItem.status || 'upcoming',
        images: newItem.images || [],
        category: newItem.category,
        condition: newItem.condition,
        location: newItem.location
      };

      const createdAuction = await auctionAPI.createAuction(auctionData);
      console.log('Created new auction item:', createdAuction);
      setAuctionItems(prev => [...prev, createdAuction]);
      
      return createdAuction;
    } catch (error) {
      console.error('Error creating auction:', error);
      setError('Failed to create auction');
      
      return null;
    }
  };

  const updateAuctionItem = async (id, updatedItem) => {
    try {
      setError(null);
      const auctionData = {
        title: updatedItem.title,
        description: updatedItem.description,
        starting_price: parseFloat(updatedItem.basePrice),
        current_price: parseFloat(updatedItem.currentPrice || updatedItem.basePrice),
        reserve_price: updatedItem.reservePrice ? parseFloat(updatedItem.reservePrice) : null,
        start_date: updatedItem.startDate,
        end_date: updatedItem.endDate,
        status: updatedItem.status,
        images: updatedItem.images || [],
        category: updatedItem.category,
        condition: updatedItem.condition,
        location: updatedItem.location
      };

      const updatedAuction = await auctionAPI.updateAuction(id, auctionData);
      console.log('Updated auction item:', updatedAuction);
      setAuctionItems(prev => 
        prev.map(item => item.id === id ? updatedAuction : item)
      );
      
      return updatedAuction;
    } catch (error) {
      console.error('Error updating auction:', error);
      setError('Failed to update auction');
      
      return null;
    }
  };

  const deleteAuctionItem = async (id) => {
    try {
      setError(null);
      await auctionAPI.deleteAuction(id);
      console.log('Deleted auction item:', id);
      setAuctionItems(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting auction:', error);
      setError('Failed to delete auction');
    }
  };

  const clearAllAuctions = async () => {
    try {
      setError(null);
      await auctionAPI.deleteAllAuctions();
      console.log('Cleared all auction items');
      setAuctionItems([]);
    } catch (error) {
      console.error('Error clearing auctions:', error);
      setError('Failed to clear auctions');
    }
  };

  const getLiveAuctions = () => {
    const liveAuctions = auctionItems.filter(item => item.status === 'live');
    console.log('Getting live auctions:', liveAuctions);
    return liveAuctions;
  };

  const getScheduledAuctions = () => {
    const scheduledAuctions = auctionItems.filter(item => item.status === 'scheduled');
    console.log('Getting scheduled auctions:', scheduledAuctions);
    return scheduledAuctions;
  };

  const getCompletedAuctions = () => {
    const completedAuctions = auctionItems.filter(item => item.status === 'completed');
    console.log('Getting completed auctions:', completedAuctions);
    return completedAuctions;
  };

  const value = {
    auctionItems,
    loading,
    error,
    addAuctionItem,
    updateAuctionItem,
    deleteAuctionItem,
    clearAllAuctions,
    loadAuctions,
    getLiveAuctions,
    getScheduledAuctions,
    getCompletedAuctions
  };

  return (
    <AuctionContext.Provider value={value}>
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuction = () => {
  const context = useContext(AuctionContext);
  if (!context) {
    throw new Error('useAuction must be used within an AuctionProvider');
  }
  return context;
}; 