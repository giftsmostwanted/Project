import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';

export const getFooterData = async () => {
  const res = await axios.get(`${API_URL}/footer`);
  return res.data.data || res.data;
};

export const updateFooterData = async (data) => {
  const res = await axios.post(`${API_URL}/footer`, data);
  return res.data;
};