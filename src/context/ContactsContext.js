import React, { createContext, useContext, useState, useEffect } from 'react';

const ContactsContext = createContext();

// Use environment variable for API URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';

export const useContacts = () => {
  const context = useContext(ContactsContext);
  if (!context) {
    throw new Error('useContacts must be used within a ContactsProvider');
  }
  return context;
};

export const ContactsProvider = ({ children }) => {
  const [contactsData, setContactsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContactsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/contacts`);
      if (!response.ok) {
        throw new Error('Failed to fetch contacts data');
      }
      
      const data = await response.json();
      setContactsData(data.data || data);
    } catch (err) {
      console.error('Error fetching contacts data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveContactsData = async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error('Failed to save contacts data');
      }

      const result = await response.json();
      setContactsData(result);
      return result;
    } catch (err) {
      console.error('Error saving contacts data:', err);
      throw err;
    }
  };

  const refreshContactsData = () => {
    fetchContactsData();
  };

  useEffect(() => {
    fetchContactsData();
  }, []);

  const value = {
    contactsData,
    loading,
    error,
    saveContactsData,
    refreshContactsData
  };

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
};

export default ContactsContext;