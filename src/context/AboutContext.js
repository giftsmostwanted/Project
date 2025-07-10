import React, { createContext, useContext, useState, useEffect } from 'react';
import { aboutAPI } from '../services/api';

const AboutContext = createContext();

export const useAbout = () => {
  const context = useContext(AboutContext);
  if (!context) {
    throw new Error('useAbout must be used within an AboutProvider');
  }
  return context;
};

export const AboutProvider = ({ children }) => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load data from backend on component mount
  useEffect(() => {
    loadAboutData();
  }, []);

  const loadAboutData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await aboutAPI.getAboutData();
      setAboutData(data);
      console.log('Loaded about page data from backend:', data);
    } catch (error) {
      console.error('Error loading about page data from backend:', error);
      setError('Failed to load about page data');
    } finally {
      setLoading(false);
    }
  };

  const saveAboutData = async (newData) => {
    try {
      setError(null);
      const savedData = await aboutAPI.saveAboutData(newData);
      console.log('Saved about page data:', savedData);
      setAboutData(savedData);
      return savedData;
    } catch (error) {
      console.error('Error saving about page data:', error);
      setError('Failed to save about page data');
      return null;
    }
  };

  const updateAboutData = async (updatedData) => {
    try {
      setError(null);
      const savedData = await aboutAPI.updateAboutData(updatedData);
      console.log('Updated about page data:', savedData);
      setAboutData(savedData);
      return savedData;
    } catch (error) {
      console.error('Error updating about page data:', error);
      setError('Failed to update about page data');
      return null;
    }
  };

  const value = {
    aboutData,
    loading,
    error,
    loadAboutData,
    saveAboutData,
    updateAboutData
  };

  return (
    <AboutContext.Provider value={value}>
      {children}
    </AboutContext.Provider>
  );
}; 