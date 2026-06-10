import React, { useState, useEffect } from 'react';
import './Sales.css';

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    productId: '',
    quantity: 1,
    discount: 0,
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

    if (formData.quantity > selectedProduct.inStock) {
      alert(`Cannot sell ${formData.quantity}. Only ${selectedProduct.inStock} in stock.`);
      return;
    }

    fetch('http://localhost:5000/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: selectedProduct._id,
        quantity: Number(formData.quantity),
        discount: Number(formData.discount),
        date: formData.date
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) alert(data.error);
        else {
          alert('Sale completed successfully!');
          setFormData({ ...formData, productId: '', quantity: 1, discount: 0 });
          setSelectedProduct(null);
        }
      })
      .catch(err => console.error('Error recording sale:', err));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  const getSaleRate = () => {
    if (!selectedProduct) return 0;
    const discountAmount = selectedProduct.rate * (formData.discount / 100);
    return selectedProduct.rate - discountAmount;
  };

  return (
    <div className="sales-page theme-bg-seiko">
      <div className="sales-container glass-card">
        <div className="page-header">
          <h1>Sale Product</h1>
        </div>

        <form className="sales-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Product ID</label>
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
              {selectedProduct && (
                <div className="stock-info">
                  Available Stock: <span className={selectedProduct.inStock > 0 ? 'success' : 'danger'}>{selectedProduct.inStock}</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Original Rate</label>
              <div className="read-only-val strike">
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
              <label className="form-label">Sale Rate</label>
              <div className="read-only-val highlight">
                {formatCurrency(getSaleRate())}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Discount (%)</label>
              <input 
                type="number" 
                className="form-control" 
                name="discount" 
                value={formData.discount} 
                onChange={handleChange} 
                min="0"
                max="100"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Amount</label>
              <div className="read-only-val total-amount">
                {formatCurrency(getSaleRate() * formData.quantity)}
              </div>
            </div>
          </div>

          <div className="form-actions mt-4">
            <button type="button" className="btn btn-outline" onClick={() => {
              setFormData({ ...formData, productId: '', quantity: 1, discount: 0 });
              setSelectedProduct(null);
            }}>Reset</button>
            <button type="submit" className="btn btn-primary bg-gold">Complete Sale</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Sales;
