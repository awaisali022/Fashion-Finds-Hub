import React, { useState, useEffect } from 'react';
import { apiCall } from '../config/api';

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [subscribers, setSubscribers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [activeTab, setActiveTab] = useState('analytics');

  // Modal triggers
  const [productModal, setProductModal] = useState({ open: false, isEdit: false, data: null });
  const [categoryModal, setCategoryModal] = useState({ open: false, isEdit: false, data: null });

  // Fields for forms
  const [prodForm, setProdForm] = useState({
    title: '', description: '', shortDescription: '', price_usd: '',
    amazon_url: '', category: '', brand: '', tags: '', pros: '', cons: '',
    imageUrl: ''
  });

  const [catForm, setCatForm] = useState({ name: '', description: '', icon: '' });

  const loadDashboardData = async () => {
    try {
      const sumData = await apiCall('/analytics/summary');
      setSummary(sumData.data);
    } catch (err) {
      console.error('Error fetching analytics summary:', err);
    }

    try {
      const subData = await apiCall('/newsletter/list');
      setSubscribers(subData.data || []);
    } catch (err) {
      console.error('Error fetching subscribers:', err);
    }

    try {
      const prodData = await apiCall('/products?limit=100');
      setProducts(prodData.data || []);
    } catch (err) {
      console.error('Error fetching products:', err);
    }

    try {
      const catData = await apiCall('/categories');
      setCategories(catData.data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...prodForm,
        price_usd: Number(prodForm.price_usd),
        tags: prodForm.tags.split(',').map(t => t.trim()),
        pros: prodForm.pros.split(',').map(p => p.trim()),
        cons: prodForm.cons.split(',').map(c => c.trim()),
        images: [{ url: prodForm.imageUrl || 'https://via.placeholder.com/300' }]
      };

      if (productModal.isEdit) {
        await apiCall(`/products/${productModal.data._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await apiCall('/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      setProductModal({ open: false, isEdit: false, data: null });
      loadDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (categoryModal.isEdit) {
        await apiCall(`/categories/${categoryModal.data._id}`, {
          method: 'PUT',
          body: JSON.stringify(catForm)
        });
      } else {
        await apiCall('/categories', {
          method: 'POST',
          body: JSON.stringify(catForm)
        });
      }
      setCategoryModal({ open: false, isEdit: false, data: null });
      loadDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openAddProduct = () => {
    setProdForm({
      title: '', description: '', shortDescription: '', price_usd: '',
      amazon_url: '', category: categories[0]?._id || '', brand: '', tags: '', pros: '', cons: '',
      imageUrl: ''
    });
    setProductModal({ open: true, isEdit: false, data: null });
  };

  const openEditProduct = (prod) => {
    setProdForm({
      title: prod.title,
      description: prod.description || '',
      shortDescription: prod.shortDescription || '',
      price_usd: prod.price_usd || '',
      amazon_url: prod.amazon_url || '',
      category: prod.category?._id || '',
      brand: prod.brand || '',
      tags: prod.tags?.join(', ') || '',
      pros: prod.pros?.join(', ') || '',
      cons: prod.cons?.join(', ') || '',
      imageUrl: prod.images?.[0]?.url || ''
    });
    setProductModal({ open: true, isEdit: true, data: prod });
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await apiCall(`/products/${id}`, { method: 'DELETE' });
      loadDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container dashboard-container">
      <div className="dashboard-header">
        <h1>Admin <span className="text-gradient">Control Dashboard</span></h1>
        <p>Telemetry stats, catalog management, and newsletter logs.</p>
      </div>

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button className={activeTab === 'analytics' ? 'active' : ''} onClick={() => setActiveTab('analytics')}>📊 Analytics</button>
        <button className={activeTab === 'products' ? 'active' : ''} onClick={() => setActiveTab('products')}>🛍️ Products</button>
        <button className={activeTab === 'categories' ? 'active' : ''} onClick={() => setActiveTab('categories')}>📁 Categories</button>
        <button className={activeTab === 'subs' ? 'active' : ''} onClick={() => setActiveTab('subs')}>✉️ Subscribers</button>
      </div>

      {/* Content */}
      <div className="tab-viewport">
        {activeTab === 'analytics' && summary && (
          <div className="analytics-view">
            {/* Stat Cards */}
            <div className="stats-row">
              <div className="glass-card stat-card">
                <h3>Total Products</h3>
                <p className="stat-number">{summary.totalProducts}</p>
              </div>
              <div className="glass-card stat-card">
                <h3>Affiliate Click-throughs</h3>
                <p className="stat-number">{summary.totalClicks}</p>
              </div>
              <div className="glass-card stat-card">
                <h3>Clicks Registered Today</h3>
                <p className="stat-number">{summary.clicksToday}</p>
              </div>
              <div className="glass-card stat-card glow">
                <h3>Est. Affiliate Revenue</h3>
                <p className="stat-number">${summary.revenueEstimate}</p>
              </div>
            </div>

            {/* Visual Analytics */}
            <div className="visual-analytics-row">
              <div className="glass-card visual-card">
                <h3>Most Visited Products</h3>
                <div className="chart-container">
                  {summary.topProducts?.map(prod => (
                    <div className="chart-bar-item" key={prod._id}>
                      <span className="bar-label">{prod.title}</span>
                      <div className="bar-track">
                        <div 
                          className="bar-fill" 
                          style={{ width: `${Math.min(100, (prod.clickCount || 1) * 10)}%` }}
                        ></div>
                      </div>
                      <span className="bar-value">{prod.clickCount || 0} clicks</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="products-view">
            <div className="view-header">
              <h3>Catalog Listings</h3>
              <button className="btn btn-primary" onClick={openAddProduct}>+ Add Product</button>
            </div>
            <div className="glass-card table-card">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Clicks</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(prod => (
                    <tr key={prod._id}>
                      <td><strong>{prod.title}</strong></td>
                      <td>{prod.category?.name || 'Unassigned'}</td>
                      <td>${prod.price_usd}</td>
                      <td>📊 {prod.clickCount || 0}</td>
                      <td>
                        <div className="row-actions">
                          <button className="btn-edit" onClick={() => openEditProduct(prod)}>✏️</button>
                          <button className="btn-del" onClick={() => handleDeleteProduct(prod._id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="categories-view">
            <div className="view-header">
              <h3>Available Categories</h3>
              <button className="btn btn-primary" onClick={() => setCategoryModal({ open: true, isEdit: false, data: null })}>+ Add Category</button>
            </div>
            <div className="glass-card table-card">
              <table>
                <thead>
                  <tr>
                    <th>Icon</th>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Active</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(cat => (
                    <tr key={cat._id}>
                      <td>{cat.icon || '📁'}</td>
                      <td><strong>{cat.name}</strong></td>
                      <td>`{cat.slug}`</td>
                      <td>{cat.isActive ? '✅ Active' : '❌ Offline'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'subs' && (
          <div className="subs-view">
            <h3>Newsletter Subscribers</h3>
            <div className="glass-card table-card">
              <table>
                <thead>
                  <tr>
                    <th>Email Address</th>
                    <th>Date Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map(sub => (
                    <tr key={sub._id}>
                      <td>{sub.email}</td>
                      <td>{new Date(sub.subscribedAt).toLocaleString()}</td>
                      <td>{sub.isActive ? '🟢 Active Subscriber' : '🔴 Unsubscribed'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Product Edit / Add Modal */}
      {productModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>{productModal.isEdit ? 'Update Product' : 'Add New Product'}</h3>
            <form onSubmit={handleProductSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-col">
                  <label>Title</label>
                  <input type="text" value={prodForm.title} onChange={e => setProdForm({...prodForm, title: e.target.value})} required />
                </div>
                <div className="form-col">
                  <label>Price (USD)</label>
                  <input type="number" value={prodForm.price_usd} onChange={e => setProdForm({...prodForm, price_usd: e.target.value})} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-col">
                  <label>Amazon Affiliate URL</label>
                  <input type="text" value={prodForm.amazon_url} onChange={e => setProdForm({...prodForm, amazon_url: e.target.value})} required />
                </div>
                <div className="form-col">
                  <label>Category</label>
                  <select value={prodForm.category} onChange={e => setProdForm({...prodForm, category: e.target.value})}>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-col">
                  <label>Product Image URL (e.g. Unsplash or Amazon link)</label>
                  <input type="text" value={prodForm.imageUrl} placeholder="https://images.unsplash.com/photo-..." onChange={e => setProdForm({...prodForm, imageUrl: e.target.value})} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-col">
                  <label>Short Description</label>
                  <input type="text" value={prodForm.shortDescription} onChange={e => setProdForm({...prodForm, shortDescription: e.target.value})} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-col">
                  <label>Full Review / Description</label>
                  <textarea rows="3" value={prodForm.description} onChange={e => setProdForm({...prodForm, description: e.target.value})}></textarea>
                </div>
              </div>
              <div className="form-row">
                <div className="form-col">
                  <label>Pros (comma separated)</label>
                  <input type="text" value={prodForm.pros} placeholder="Feature 1, Feature 2" onChange={e => setProdForm({...prodForm, pros: e.target.value})} />
                </div>
                <div className="form-col">
                  <label>Cons (comma separated)</label>
                  <input type="text" value={prodForm.cons} placeholder="Negative 1, Negative 2" onChange={e => setProdForm({...prodForm, cons: e.target.value})} />
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn btn-secondary" type="button" onClick={() => setProductModal({ open: false, isEdit: false, data: null })}>Cancel</button>
                <button className="btn btn-primary" type="submit">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {categoryModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Add Category</h3>
            <form onSubmit={handleCategorySubmit} className="modal-form">
              <label>Name</label>
              <input type="text" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} required />
              <label>Description</label>
              <input type="text" value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})} />
              <label>Icon Emoji</label>
              <input type="text" value={catForm.icon} placeholder="💻" onChange={e => setCatForm({...catForm, icon: e.target.value})} />
              <div className="modal-actions">
                <button className="btn btn-secondary" type="button" onClick={() => setCategoryModal({ open: false, isEdit: false, data: null })}>Cancel</button>
                <button className="btn btn-primary" type="submit">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .dashboard-container {
          margin-top: 40px;
        }
        .dashboard-header {
          margin-bottom: 30px;
        }
        .dashboard-header h1 {
          font-size: 2.2rem;
          font-weight: 800;
        }
        .dashboard-header p {
          color: var(--text-secondary);
        }
        .dashboard-tabs {
          display: flex;
          gap: 12px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
          margin-bottom: 30px;
        }
        .dashboard-tabs button {
          padding: 10px 20px;
          border-radius: 10px;
          color: var(--text-secondary);
          font-weight: 600;
          transition: var(--transition-smooth);
        }
        .dashboard-tabs button:hover, .dashboard-tabs button.active {
          background: var(--bg-secondary);
          color: white;
        }
        .stats-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        .stat-card {
          padding: 24px;
        }
        .stat-card h3 {
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-bottom: 10px;
        }
        .stat-number {
          font-size: 2rem;
          font-weight: 800;
        }
        .stat-card.glow {
          border-color: rgba(16, 185, 129, 0.4);
          background: radial-gradient(circle at bottom left, rgba(16, 185, 129, 0.08) 0%, transparent 60%);
        }
        .visual-card {
          padding: 30px;
        }
        .visual-card h3 {
          margin-bottom: 24px;
        }
        .chart-container {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .chart-bar-item {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .bar-label {
          width: 200px;
          font-size: 0.9rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .bar-track {
          flex: 1;
          height: 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 6px;
          overflow: hidden;
        }
        .bar-fill {
          height: 100%;
          background: var(--accent-gradient);
          border-radius: 6px;
        }
        .bar-value {
          width: 100px;
          font-size: 0.9rem;
          text-align: right;
          color: var(--text-secondary);
        }
        .view-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .table-card {
          overflow-x: auto;
          border-radius: 12px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        th, td {
          padding: 16px 20px;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.9rem;
        }
        th {
          background: rgba(255, 255, 255, 0.02);
          color: var(--text-secondary);
          font-weight: 600;
        }
        tr:hover td {
          background: rgba(255, 255, 255, 0.01);
        }
        .row-actions {
          display: flex;
          gap: 8px;
        }
        .row-actions button {
          font-size: 1.1rem;
        }
        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 20px;
        }
        .form-row {
          display: flex;
          gap: 16px;
        }
        .form-col {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .modal-form input, .modal-form select, .modal-form textarea {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 10px 12px;
          color: white;
          font-family: inherit;
        }
        .modal-form label {
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 600;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 20px;
        }
      `}</style>
    </div>
  );
}
