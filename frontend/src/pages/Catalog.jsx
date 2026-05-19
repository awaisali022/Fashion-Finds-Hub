import React, { useState, useEffect } from 'react';
import { apiCall } from '../config/api';
import ProductCard from '../components/ProductCard';

export default function Catalog({ onViewDetails, onAddToCart, queryPreset, setQueryPreset }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  
  // Filters
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [sort, setSort] = useState('');

  // Read queryPreset from Home search or category triggers
  useEffect(() => {
    if (queryPreset) {
      if (queryPreset.startsWith('category=')) {
        setSelectedCategory(queryPreset.replace('category=', ''));
      } else {
        setSearch(queryPreset);
      }
      setQueryPreset(''); // Clear preset once loaded
    }
  }, [queryPreset]);

  // Load categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await apiCall('/categories');
        setCategories(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);

  // Fetch products with active filters
  const fetchProducts = async () => {
    setLoading(true);
    try {
      let queryParts = [];
      if (search) queryParts.push(`search=${encodeURIComponent(search)}`);
      if (selectedCategory) {
        // Find category ID by slug
        const matched = categories.find(c => c.slug === selectedCategory);
        if (matched) queryParts.push(`category=${matched._id}`);
      }
      if (minPrice) queryParts.push(`minPrice=${minPrice}`);
      if (maxPrice) queryParts.push(`maxPrice=${maxPrice}`);
      if (rating) queryParts.push(`rating=${rating}`);
      if (sort) queryParts.push(`sort=${sort}`);

      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const res = await apiCall(`/products${queryString}`);
      setProducts(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, selectedCategory, minPrice, maxPrice, rating, sort, categories]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setSort('');
  };

  return (
    <div className="container catalog-layout">
      {/* Sidebar Filter Panel */}
      <aside className="glass-card filter-sidebar">
        <div className="filter-header">
          <h3>Filters</h3>
          <button className="btn-clear" onClick={clearFilters}>Clear All</button>
        </div>

        <div className="filter-group">
          <label>Search</label>
          <input 
            type="text" 
            placeholder="Type keyword..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Category</label>
          <select 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat._id} value={cat.slug}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Price Range (USD)</label>
          <div className="price-range-inputs">
            <input 
              type="number" 
              placeholder="Min" 
              value={minPrice} 
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <input 
              type="number" 
              placeholder="Max" 
              value={maxPrice} 
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-group">
          <label>Minimum Rating</label>
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">Any Rating</option>
            <option value="4">4★ & above</option>
            <option value="3.5">3.5★ & above</option>
            <option value="3">3★ & above</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Sort By</label>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Default</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </aside>

      {/* Products Grid View */}
      <main className="catalog-main">
        <div className="catalog-results-header">
          <p>{products.length} Products Found</p>
        </div>

        {loading ? (
          <div className="loading-state">
            <span className="spinner">⌛</span>
            <p>Fetching premium recommendations...</p>
          </div>
        ) : (
          <div className="catalog-products-grid">
            {products.length > 0 ? (
              products.map(prod => (
                <ProductCard 
                  key={prod._id} 
                  product={prod} 
                  onViewDetails={onViewDetails} 
                  onAddToCart={onAddToCart}
                />
              ))
            ) : (
              <div className="empty-state glass-card">
                <span className="empty-icon">🔍</span>
                <h3>No items matched your query</h3>
                <p>Try clearing some filters or searching for alternative tech or gadgets.</p>
                <button className="btn btn-primary" onClick={clearFilters}>Reset Filters</button>
              </div>
            )}
          </div>
        )}
      </main>

      <style>{`
        .catalog-layout {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 30px;
          margin-top: 40px;
        }
        @media (max-width: 992px) {
          .catalog-layout {
            grid-template-columns: 1fr;
          }
        }
        .filter-sidebar {
          padding: 24px;
          height: fit-content;
        }
        .filter-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 12px;
        }
        .filter-header h3 {
          font-size: 1.2rem;
        }
        .btn-clear {
          font-size: 0.8rem;
          color: var(--accent-color);
          font-weight: 600;
        }
        .filter-group {
          margin-bottom: 20px;
        }
        .filter-group label {
          display: block;
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 8px;
          font-weight: 600;
        }
        .filter-group input, .filter-group select {
          width: 100%;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 10px 12px;
          color: white;
          font-family: inherit;
        }
        .filter-group input:focus, .filter-group select:focus {
          outline: none;
          border-color: var(--accent-color);
        }
        .price-range-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .catalog-results-header {
          margin-bottom: 20px;
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
        .catalog-products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 24px;
        }
        .loading-state {
          text-align: center;
          padding: 80px 0;
          color: var(--text-secondary);
        }
        .loading-state .spinner {
          font-size: 2.5rem;
          display: inline-block;
          animation: spin 1s infinite linear;
          margin-bottom: 16px;
        }
        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 40px;
        }
        .empty-icon {
          font-size: 3rem;
          margin-bottom: 16px;
          display: block;
        }
        .empty-state h3 {
          margin-bottom: 8px;
        }
        .empty-state p {
          color: var(--text-secondary);
          margin-bottom: 20px;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
