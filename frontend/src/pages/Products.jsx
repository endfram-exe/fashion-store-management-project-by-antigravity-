import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setLoading(false);
      });
  };

  const confirmDelete = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const handleDelete = () => {
    if (!productToDelete) return;

    fetch(`http://localhost:5000/api/products/${productToDelete._id}`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(() => {
        setShowDeleteModal(false);
        setProductToDelete(null);
        fetchProducts(); // Refresh list
      })
      .catch(err => console.error('Error deleting product:', err));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) return <div className="loading">Loading products...</div>;

  return (
    <div className="products-page">
      <div className="page-header flex-between">
        <h1>Products</h1>
        <Link to="/products/add" className="btn btn-primary">
          <Plus size={18} /> Add Product
        </Link>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Product Name</th>
                <th>Brand</th>
                <th>For</th>
                <th>Season</th>
                <th>Rate</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? products.map(product => (
                <tr key={product._id}>
                  <td>{product.productId}</td>
                  <td>{product.name}</td>
                  <td>{product.brand}</td>
                  <td>{product.productFor}</td>
                  <td>{product.season}</td>
                  <td>{formatCurrency(product.rate)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="icon-btn edit-btn" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button 
                        className="icon-btn delete-btn" 
                        title="Delete"
                        onClick={() => confirmDelete(product)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">No products found. Add a product to get started.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-card">
            <div className="modal-icon-wrapper">
              <Trash2 size={32} className="modal-icon danger" />
            </div>
            <h2>Delete Product</h2>
            <p>Are you sure you want to delete this product? This action cannot be undone and will delete related sales and purchases.</p>
            <div className="modal-actions">
              <button className="btn" onClick={() => setShowDeleteModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
