import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from '../Sidebar/sidebar';
import Dashboard from '../Dashboard/dashboard';
// Import other admin pages as you create them
import LayoutEdit from '../LayoutEdit/LayoutEdit';
import AddtoAuction from '../AuctionSettings/AddtoAuction';
import AddProduct from '../ProductListing/AddProduct';
import CustomerOrders from '../CustomerOrders/CustomerOrders';
import AuctionRegistrations from '../AuctionRegistrations/AuctionRegistrations';
import LiveBids from '../LiveBids/LiveBids';
import BlogManagement from '../BlogManagement/BlogManagement';
import UserManagement from '../UserManagement/UserManagement';
import ProductListings from '../ProductListings/ProductListings';
import BidListings from '../BidListings/BidListings';
import LiveAuctions from '../LiveAuctions/LiveAuctions';
import VisitorAnalytics from '../VisitorAnalytics/VisitorAnalytics';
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
          <Route path="live-auctions" element={<LiveAuctions />} />
          <Route path="visitor-analytics" element={<VisitorAnalytics />} />
          <Route path="layout" element={<LayoutEdit />} />
          <Route path="auction" element={<AddtoAuction />} />
          <Route path="products" element={<AddProduct />} />
          <Route path="product-listings" element={<ProductListings />} />
          <Route path="bid-listings" element={<BidListings />} />
          <Route path="customer-orders" element={<CustomerOrders />} />
          <Route path="auction-registrations" element={<AuctionRegistrations />} />
          <Route path="live-bids" element={<LiveBids />} />
          <Route path="blog" element={<BlogManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="*" element={<div>Page not found</div>} />
          {/* Add other admin routes here later */}
        </Routes>
      </div>
    </div>
  );
};

export default AdminLayout; 