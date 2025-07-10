import axios from 'axios';

const API_URL = '/api/footer';

export const getFooterData = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};

export const updateFooterData = async (data) => {
  const res = await axios.post(API_URL, data);
  return res.data;
}; 