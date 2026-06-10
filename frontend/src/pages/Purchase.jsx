import React, { useState, useEffect } from 'react';
import './Purchase.css';

const Purchase = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    productId: '',
    quantity: 1,
    date: new Date().toISOString().split('T')[0]
  });
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error('Error fetching products:', err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'productId') {
      const prod = products.find(p => p._id === value);
      setSelectedProduct(prod);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    fetch('http://localhost:5000/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: selectedProduct._id,
        quantity: Number(formData.quantity),
        date: formData.date
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) alert(data.error);
        else {
          alert('Purchase completed successfully!');
          setFormData({ ...formData, productId: '', quantity: 1 });
          setSelectedProduct(null);
        }
      })
      .catch(err => console.error('Error recording purchase:', err));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="purchase-page theme-bg">
      <div className="purchase-container glass-card">
        <div className="page-header">
          <h1>Purchase Product</h1>
        </div>

        <form className="purchase-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Select Product</label>
              <select 
                className="form-control" 
                name="productId" 
                value={formData.productId} 
                onChange={handleChange} 
                required
              >
                <option value="" disabled>Select Product</option>
                {products.map(p => (
                  <option key={p._id} value={p._id}>{p.name} ({p.productId})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Product Rate</label>
              <div className="read-only-val highlight">
                {selectedProduct ? formatCurrency(selectedProduct.rate) : '₹ 0'}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">No. of Items</label>
              <input 
                type="number" 
                className="form-control" 
                name="quantity" 
                value={formData.quantity} 
                onChange={handleChange} 
                min="1" 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Amount</label>
              <div className="read-only-val total-amount">
                {selectedProduct ? formatCurrency(selectedProduct.rate * formData.quantity) : '₹ 0'}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Purchase Date</label>
              <input 
                type="date" 
                className="form-control" 
                name="date" 
                value={formData.date} 
                onChange={handleChange} 
                required 
              />
            </div>
          </div>

          <div className="form-actions mt-4">
            <button type="button" className="btn btn-outline" onClick={() => {
              setFormData({ ...formData, productId: '', quantity: 1 });
              setSelectedProduct(null);
            }}>Reset</button>
            <button type="submit" className="btn btn-primary">Confirm Purchase</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Purchase;
