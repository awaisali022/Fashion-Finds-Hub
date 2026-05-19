import React, { useState, useEffect } from 'react';
import { apiCall } from '../config/api';
import ProductCard from '../components/ProductCard';

export default function Home({ onViewDetails, onAddToCart, setActivePage, setCatalogQuery }) {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [searchVal, setSearchVal] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const featData = await apiCall('/products/featured');
        setFeatured(featData.data || []);

        const trendData = await apiCall('/products/trending');
        setTrending(trendData.data || []);

        const catData = await apiCall('/categories');
        setCategories(catData.data || []);

        const blogData = await apiCall('/blog');
        setBlogs(blogData.data ? blogData.data.slice(0, 3) : []);
      } catch (err) {
        console.error('Home load error:', err);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      setCatalogQuery(searchVal);
      setActivePage('catalog');
    }
  };

  const handleCategoryClick = (catSlug) => {
    setCatalogQuery(`category=${catSlug}`);
    setActivePage('catalog');
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section glass-card">
        <div className="hero-content">
          <span className="badge badge-featured">Special Offers Inside</span>
          <h1>Find the Best Products, <br /><span className="text-gradient">Recommended for You</span></h1>
          <p className="hero-subtitle">We research, rate, and match you with premium items directly on Amazon. Save time and get verified recommendations instantly.</p>
          
          <form className="hero-search-box" onSubmit={handleSearchSubmit}>
            <input 
              type="text" 
              placeholder="Search gadgets, home items, or fashion..." 
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
            />
            <button className="btn btn-primary" type="submit">Search</button>
          </form>
        </div>
        <div className="hero-glow"></div>
      </section>

      {/* Categories Grid */}
      <section className="section-spacing container">
        <h2 className="section-title">Browse <span className="text-gradient">Categories</span></h2>
        <div className="categories-grid">
          {categories.map(cat => (
            <div 
              key={cat._id} 
              className="glass-card category-item" 
              onClick={() => handleCategoryClick(cat.slug)}
            >
              <div className="category-icon">
                {cat.slug === 'electronics' && '💻'}
                {cat.slug === 'kitchen' && '🍳'}
                {cat.slug === 'books' && '📚'}
                {cat.slug === 'sports' && '⚽'}
                {cat.slug === 'beauty' && '💄'}
                {cat.slug === 'fashion' && '👕'}
                {!['electronics', 'kitchen', 'books', 'sports', 'beauty', 'fashion'].includes(cat.slug) && '📦'}
              </div>
              <h3>{cat.name}</h3>
              <p>{cat.description || 'Verified products'}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-spacing container">
        <div className="section-header">
          <h2 className="section-title">Featured <span className="text-gradient">Products</span></h2>
          <button className="btn btn-secondary" onClick={() => setActivePage('catalog')}>View All</button>
        </div>
        <div className="products-grid">
          {featured.length > 0 ? (
            featured.map(prod => (
              <ProductCard 
                key={prod._id} 
                product={prod} 
                onViewDetails={onViewDetails} 
                onAddToCart={onAddToCart}
              />
            ))
          ) : (
            <p className="fallback-text">Loading featured items...</p>
          )}
        </div>
      </section>

      {/* Trending Products */}
      <section className="section-spacing container">
        <div className="section-header">
          <h2 className="section-title">Trending <span className="text-gradient">Deals</span></h2>
          <button className="btn btn-secondary" onClick={() => setActivePage('catalog')}>Explore Deals</button>
        </div>
        <div className="products-grid">
          {trending.length > 0 ? (
            trending.map(prod => (
              <ProductCard 
                key={prod._id} 
                product={prod} 
                onViewDetails={onViewDetails} 
                onAddToCart={onAddToCart}
              />
            ))
          ) : (
            <p className="fallback-text">Loading trending items...</p>
          )}
        </div>
      </section>

      {/* Blog Previews */}
      <section className="section-spacing container">
        <h2 className="section-title">From the <span className="text-gradient">Blog</span></h2>
        <div className="blog-grid">
          {blogs.map(post => (
            <div key={post._id} className="glass-card blog-card" onClick={() => setActivePage('blog')}>
              <div className="blog-card-img" style={{ backgroundImage: `url(${post.featuredImage || 'https://via.placeholder.com/400x200'})` }}></div>
              <div className="blog-card-content">
                <span className="blog-tag">{post.category || 'Guides'}</span>
                <h3>{post.title}</h3>
                <p>{post.excerpt || 'Read our detailed reviews...'}</p>
                <div className="blog-card-footer">
                  <span>By {post.author?.name || 'Admin'}</span>
                  <span>{new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        .home-container {
          padding-bottom: 40px;
        }
        .hero-section {
          margin: 20px auto 60px;
          max-width: 1280px;
          padding: 80px 40px;
          display: flex;
          align-items: center;
          position: relative;
          overflow: hidden;
          background: radial-gradient(circle at top right, rgba(16, 185, 129, 0.08) 0%, transparent 60%);
        }
        .hero-content {
          max-width: 700px;
          position: relative;
          z-index: 2;
        }
        .hero-content h1 {
          font-size: 3rem;
          font-weight: 800;
          line-height: 1.2;
          margin: 16px 0 20px;
        }
        .hero-subtitle {
          font-size: 1.1rem;
          color: var(--text-secondary);
          margin-bottom: 30px;
          line-height: 1.6;
        }
        .hero-search-box {
          display: flex;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 6px;
          max-width: 550px;
        }
        .hero-search-box input {
          flex: 1;
          border: none;
          background: none;
          color: white;
          padding: 10px 16px;
          font-family: inherit;
        }
        .hero-search-box input:focus {
          outline: none;
        }
        .hero-glow {
          position: absolute;
          width: 300px;
          height: 300px;
          background: var(--accent-gradient);
          filter: blur(120px);
          opacity: 0.15;
          top: -50px;
          right: -50px;
          pointer-events: none;
        }
        .section-spacing {
          margin-bottom: 60px;
        }
        .section-title {
          font-size: 1.8rem;
          font-weight: 700;
          margin-bottom: 24px;
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .section-header .section-title {
          margin-bottom: 0;
        }
        .categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 20px;
        }
        .category-item {
          padding: 24px;
          text-align: center;
          cursor: pointer;
        }
        .category-icon {
          font-size: 2.5rem;
          margin-bottom: 16px;
        }
        .category-item h3 {
          font-size: 1.1rem;
          margin-bottom: 6px;
        }
        .category-item p {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 24px;
        }
        .blog-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
        }
        .blog-card {
          cursor: pointer;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .blog-card-img {
          height: 180px;
          background-size: cover;
          background-position: center;
        }
        .blog-card-content {
          padding: 20px;
        }
        .blog-tag {
          font-size: 0.75rem;
          color: var(--accent-color);
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 8px;
          display: inline-block;
        }
        .blog-card h3 {
          font-size: 1.2rem;
          margin-bottom: 8px;
          color: var(--text-primary);
        }
        .blog-card p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 16px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .blog-card-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: var(--text-secondary);
          border-top: 1px solid var(--border-color);
          padding-top: 12px;
        }
        .fallback-text {
          color: var(--text-secondary);
          grid-column: 1 / -1;
          text-align: center;
          padding: 40px;
        }
      `}</style>
    </div>
  );
}
