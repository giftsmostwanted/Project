import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from '../Sidebar/sidebar';
import Dashboard from '../Dashboard/dashboard';
// Import other admin pages as you create them
import LayoutEdit from '../LayoutEdit/LayoutEdit';
import AddtoAuction from '../AuctionSettings/AddtoAuction';
import AddProduct from '../ProductListing/AddProduct';
import CustomerOrders from '../CustomerOrders/CustomerOrders';
// import Products from '../Products/Products';
// import BlogPosting from '../BlogPosting/BlogPosting';
import './adminLayout.css';

const AdminLayout = () => {
  return (
    <div className="admin-layout">
      <div className="admin-layout-sidebar">
        <Sidebar />
      </div>
      <div className="admin-layout-content">
        <Routes>
          <Route index element={<Dashboard />} /> {/* Renders Dashboard at /admin by default */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="layout" element={<LayoutEdit />} />
          <Route path="auction" element={<AddtoAuction />} />
          <Route path="products" element={<AddProduct />} />
          <Route path="customer-orders" element={<CustomerOrders />} />
          <Route path="blog" element={<div>Blog Posting Page (Placeholder)</div>} />
          {/* Add other admin routes here later */}
        </Routes>
      </div>
    </div>
  );
};

export default AdminLayout; 