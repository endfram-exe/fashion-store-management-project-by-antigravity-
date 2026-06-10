import React, { useState, useEffect } from 'react';
import { IndianRupee, Layers, Package, AlertCircle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import './Reports.css';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching reports stats:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading">Loading reports...</div>;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Mock data for charts since backend only gives aggregates currently
  const salesVsPurchaseData = [
    { name: '15 May', sales: 40000, purchase: 24000 },
    { name: '16 May', sales: 65000, purchase: 38000 },
    { name: '17 May', sales: 55000, purchase: 32000 },
    { name: '18 May', sales: 42000, purchase: 30000 },
    { name: '19 May', sales: 50000, purchase: 28000 },
    { name: '20 May', sales: stats.totalSalesAmount || 60000, purchase: stats.totalPurchaseAmount || 45000 },
  ];

  const salesTrendData = [
    { name: '15 May', amount: 12000 },
    { name: '16 May', amount: 18000 },
    { name: '17 May', amount: 14000 },
    { name: '18 May', amount: 16000 },
    { name: '19 May', amount: 22000 },
    { name: '20 May', amount: 15000 },
    { name: '21 May', amount: 19000 },
  ];

  return (
    <div className="reports-page" data-theme="light">
      <div className="page-header">
        <h1>Reports Dashboard</h1>
      </div>

      <div className="reports-summary-grid">
        <div className="report-card">
          <div className="report-info">
            <span className="report-label">Total Sales</span>
            <span className="report-val">{formatCurrency(stats.totalSalesAmount)}</span>
            <span className="report-desc">This Month</span>
          </div>
        </div>

        <div className="report-card">
          <div className="report-info">
            <span className="report-label">Total Purchase</span>
            <span className="report-val">{formatCurrency(stats.totalPurchaseAmount)}</span>
            <span className="report-desc">This Month</span>
          </div>
        </div>

        <div className="report-card">
          <div className="report-info">
            <span className="report-label">Total Products</span>
            <span className="report-val">{stats.totalProducts}</span>
            <span className="report-desc">All Products</span>
          </div>
        </div>

        <div className="report-card low-stock-alert">
          <div className="report-info">
            <span className="report-label text-danger">Low Stock Items</span>
            <span className="report-val text-danger">{stats.lowStockAlerts.length}</span>
            <span className="report-desc text-danger">Need Attention</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h2>Sales vs Purchase</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={salesVsPurchaseData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}K`} />
                <RechartsTooltip cursor={{fill: 'transparent'}} />
                <Legend iconType="square" align="right" verticalAlign="top" />
                <Bar dataKey="sales" fill="#3182CE" name="Sales" barSize={20} radius={[4, 4, 0, 0]} />
                <Bar dataKey="purchase" fill="#A0AEC0" name="Purchase" barSize={20} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <h2>Sales Trend</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={salesTrendData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}K`} />
                <RechartsTooltip />
                <Line type="monotone" dataKey="amount" stroke="#3182CE" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
