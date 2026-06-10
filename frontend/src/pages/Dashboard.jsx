import React, { useState, useEffect } from 'react';
import { Package, Layers, IndianRupee, TrendingUp, AlertCircle } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    inStockItems: 0,
    totalSalesAmount: 0,
    totalPurchaseAmount: 0,
    recentSales: [],
    lowStockAlerts: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching dashboard stats:', err);
        setLoading(false);
      });
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass-card">
          <div className="stat-icon bg-blue">
            <Package size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Products</h3>
            <p className="stat-value">{stats.totalProducts}</p>
            <span className="stat-link">View all products</span>
          </div>
        </div>
        
        <div className="stat-card glass-card">
          <div className="stat-icon bg-green">
            <Layers size={24} />
          </div>
          <div className="stat-info">
            <h3>In Stock Items</h3>
            <p className="stat-value">{stats.inStockItems}</p>
            <span className="stat-link success">Items available</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon bg-purple">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Sales</h3>
            <p className="stat-value">{formatCurrency(stats.totalSalesAmount)}</p>
            <span className="stat-desc">This Month</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon bg-orange">
            <IndianRupee size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Purchase</h3>
            <p className="stat-value">{formatCurrency(stats.totalPurchaseAmount)}</p>
            <span className="stat-desc">This Month</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-sales card">
          <h2>Recent Sales</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Item Sold</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentSales.length > 0 ? stats.recentSales.map(sale => (
                  <tr key={sale._id}>
                    <td>{sale.product?.name} ({sale.product?.productId})</td>
                    <td>{sale.quantity}</td>
                    <td>{formatCurrency(sale.amount)}</td>
                    <td>{new Date(sale.date).toLocaleDateString()}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="text-center">No recent sales</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="low-stock card">
          <div className="low-stock-header">
            <h2>Low Stock Alert</h2>
            <AlertCircle size={20} className="warning-icon" />
          </div>
          <div className="alert-list">
            {stats.lowStockAlerts.length > 0 ? stats.lowStockAlerts.map(item => (
              <div className="alert-item" key={item._id}>
                <span className="alert-name">{item.name} ({item.productId})</span>
                <span className={`alert-count ${item.inStock === 0 ? 'danger' : 'warning'}`}>
                  {item.inStock}
                </span>
              </div>
            )) : (
              <p className="no-alerts">Stock levels are healthy.</p>
            )}
          </div>
          <button className="btn btn-primary w-100 mt-4">View Stock</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
