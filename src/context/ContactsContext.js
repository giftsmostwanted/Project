import React, { createContext, useContext, useState, useEffect } from 'react';

const ContactsContext = createContext();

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
      
      const response = await fetch('http://localhost:5001/api/contacts');
      if (!response.ok) {
        throw new Error('Failed to fetch contacts data');
      }
      
      const data = await response.json();
      setContactsData(data);
    } catch (err) {
      console.error('Error fetching contacts data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveContactsData = async (data) => {
    try {
      const response = await fetch('http://localhost:5001/api/contacts', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error('Failed to save contacts data');
      }

      const savedData = await response.json();
      setContactsData(savedData);
      return savedData;
    } catch (err) {
      console.error('Error saving contacts data:', err);
      throw err;
    }
  };

  // Add a refresh function that can be called manually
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
    fetchContactsData,
    saveContactsData,
    refreshContactsData
  };

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
}; 