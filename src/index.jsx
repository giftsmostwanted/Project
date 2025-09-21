import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Force cache refresh with timestamp
console.log('Cache buster timestamp:', Date.now());
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
