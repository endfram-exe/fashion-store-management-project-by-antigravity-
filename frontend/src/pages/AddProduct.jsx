import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
import './AddProduct.css';

const AddProduct = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    productId: '',
    name: '',
    brand: '',
    productFor: 'Men',
    season: '',
    rate: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        rate: Number(formData.rate)
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          alert(data.error);
        } else {
          navigate('/products');
        }
      })
      .catch(err => console.error('Error adding product:', err));
  };

  return (
    <div className="add-product-page">
      <div className="page-header">
        <h1>Add Product</h1>
      </div>

      <div className="card add-product-container">
        <form className="add-product-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Product ID</label>
              <input 
                type="text" 
                className="form-control" 
                name="productId" 
                placeholder="Enter Product ID (e.g. P001)"
                value={formData.productId} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input 
                type="text" 
                className="form-control" 
                name="name" 
                placeholder="Enter Product Name"
                value={formData.name} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Brand</label>
              <input 
                type="text" 
                className="form-control" 
                name="brand" 
                placeholder="Enter Brand"
                value={formData.brand} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Product For</label>
              <select 
                className="form-control" 
                name="productFor" 
                value={formData.productFor} 
                onChange={handleChange}
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
                <option value="Kids">Kids</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Season</label>
              <select 
                className="form-control" 
                name="season" 
                value={formData.season} 
                onChange={handleChange} 
                required
              >
                <option value="" disabled>Select Season</option>
                <option value="Summer">Summer</option>
                <option value="Winter">Winter</option>
                <option value="All">All</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Rate (₹)</label>
              <input 
                type="number" 
                className="form-control" 
                name="rate" 
                placeholder="Enter Rate"
                value={formData.rate} 
                onChange={handleChange} 
                required 
                min="0"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={() => navigate('/products')}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Product</button>
          </div>
        </form>

        <div className="product-preview">
          <h3>Product Preview</h3>
          <div className="preview-image-box">
            <ImagePlus size={48} className="placeholder-icon" />
            <p>No image selected</p>
          </div>
          <button type="button" className="btn btn-outline w-100">Upload Image</button>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;
