import React, { useState, useEffect } from 'react';
import './Stock.css';

const Stock = () => {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/stock')
      .then(res => res.json())
      .then(data => {
        setStock(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching stock:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading">Loading stock overview...</div>;

  const totalItems = stock.reduce((acc, item) => acc + item.inStock, 0);
  const inStockCount = stock.filter(item => item.inStock > 0).length;
  const outOfStockCount = stock.filter(item => item.inStock === 0).length;

  return (
    <div className="stock-page">
      <div className="page-header">
        <h1>Stock Overview</h1>
      </div>

      <div className="stock-layout">
        <div className="card stock-table-card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Product Name</th>
                  <th>In Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stock.map(item => (
                  <tr key={item._id}>
                    <td>{item.productId}</td>
                    <td>{item.name}</td>
                    <td>{item.inStock}</td>
                    <td>
                      <span className={`badge ${item.status === 'Yes' ? 'badge-success' : 'badge-danger'}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card stock-summary-card">
          <h2>Stock Summary</h2>
          <div className="pie-chart-placeholder">
            <div className="circle">
              <div className="inner-circle">
                <span className="total-label">Total Items</span>
                <span className="total-val">{totalItems}</span>
              </div>
            </div>
          </div>
          <div className="summary-legend">
            <div className="legend-item">
              <span className="dot success"></span>
              <span>In Stock ({inStockCount})</span>
            </div>
            <div className="legend-item">
              <span className="dot danger"></span>
              <span>Out Of Stock ({outOfStockCount})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stock;
