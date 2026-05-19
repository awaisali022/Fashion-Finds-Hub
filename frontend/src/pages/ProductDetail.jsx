import React, { useState, useEffect } from 'react';
import { apiCall } from '../config/api';
import ProductCard from '../components/ProductCard';

export default function ProductDetail({ product, onViewDetails, onAddToCart }) {
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRelated = async () => {
      if (!product?._id) return;
      setLoading(true);
      try {
        const res = await apiCall(`/products/${product._id}/related`);
        setRelated(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRelated();
  }, [product]);

  if (!product) return <div className="container">Select a product to view details.</div>;

  const handleAmazonRedirect = async () => {
    try {
      // Trigger click telemetry telemetry in MongoDB
      await apiCall(`/products/${product._id}/click`, {
        method: 'POST',
        body: JSON.stringify({ sessionId: 'session_react_frontend' })
      });
    } catch (err) {
      console.error('Click tracking failed:', err);
    }
    // Perform redirection to Amazon affiliate URL
    window.open(product.amazon_url, '_blank');
  };

  const pkrPrice = product.price_pkr || Math.round(product.price_usd * 278);

  return (
    <div className="container detail-container">
      <div className="glass-card product-detail-grid">
        {/* Left Side: Images Viewport */}
        <div className="detail-gallery">
          <div className="main-image-box">
            <img 
              src={product.images?.[0]?.url || 'https://via.placeholder.com/450'} 
              alt={product.title} 
            />
          </div>
        </div>

        {/* Right Side: Product Details & CTA */}
        <div className="detail-info-pane">
          <span className="detail-category">{product.category?.name || 'Category'}</span>
          <h1 className="detail-title">{product.title}</h1>
          
          <div className="detail-rating">
            <span className="stars">⭐ {product.rating}</span>
            <span className="reviews">({product.reviewCount || 0} reviews verified)</span>
          </div>

          <div className="detail-price-box">
            <div className="primary-price">
              <span className="label">Affiliate Offer</span>
              <h2>${product.price_usd} <span className="pkr-price">/ Rs. {pkrPrice.toLocaleString()}</span></h2>
            </div>
            {product.originalPrice_usd && (
              <span className="discount-tag">
                Save ${Math.round(product.originalPrice_usd - product.price_usd)}!
              </span>
            )}
          </div>

          <p className="detail-desc">{product.description}</p>

          <div className="detail-actions">
            <button className="btn btn-amazon btn-lg" onClick={handleAmazonRedirect}>
              🛒 View & Buy on Amazon
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => onAddToCart(product)}>
              Add to Wishlist Cart
            </button>
          </div>

          {/* Pros & Cons Section */}
          <div className="pros-cons-grid">
            <div className="pros-box">
              <h4>Pros</h4>
              <ul>
                {product.pros?.map((pro, index) => <li key={index}>✨ {pro}</li>)}
                {(!product.pros || product.pros.length === 0) && <li>Durable and robust</li>}
              </ul>
            </div>
            <div className="cons-box">
              <h4>Cons</h4>
              <ul>
                {product.cons?.map((con, index) => <li key={index}>⚠️ {con}</li>)}
                {(!product.cons || product.cons.length === 0) && <li>Availability limited</li>}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Items Grid */}
      <section className="detail-related-section">
        <h2 className="section-title">Customers Also <span className="text-gradient">Recommended</span></h2>
        {loading ? (
          <p>Loading matching recommendations...</p>
        ) : (
          <div className="products-grid">
            {related.length > 0 ? (
              related.map(prod => (
                <ProductCard 
                  key={prod._id} 
                  product={prod} 
                  onViewDetails={onViewDetails} 
                  onAddToCart={onAddToCart}
                />
              ))
            ) : (
              <p className="fallback-text">No related items currently listed.</p>
            )}
          </div>
        )}
      </section>

      <style>{`
        .detail-container {
          margin-top: 40px;
        }
        .product-detail-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 40px;
          padding: 40px;
        }
        @media (max-width: 768px) {
          .product-detail-grid {
            grid-template-columns: 1fr;
            padding: 20px;
          }
        }
        .main-image-box {
          height: 400px;
          background: rgba(255, 255, 255, 0.01);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .main-image-box img {
          max-height: 100%;
          max-width: 100%;
          object-fit: contain;
        }
        .detail-category {
          font-size: 0.8rem;
          color: var(--accent-color);
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.05em;
          margin-bottom: 8px;
          display: block;
        }
        .detail-title {
          font-size: 2rem;
          font-weight: 700;
          line-height: 1.3;
          margin-bottom: 12px;
          color: var(--text-primary);
        }
        .detail-rating {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 24px;
        }
        .detail-rating .stars {
          color: var(--amazon-gold);
          font-weight: 600;
        }
        .detail-rating .reviews {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        .detail-price-box {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
        }
        .primary-price .label {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .primary-price h2 {
          font-size: 2rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .pkr-price {
          font-size: 1.1rem;
          color: var(--text-secondary);
          font-weight: 500;
        }
        .discount-tag {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          font-weight: 700;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 0.85rem;
        }
        .detail-desc {
          color: var(--text-secondary);
          line-height: 1.7;
          margin-bottom: 30px;
        }
        .detail-actions {
          display: flex;
          gap: 16px;
          margin-bottom: 40px;
        }
        .detail-actions .btn {
          flex: 1;
          padding: 14px 24px;
        }
        .pros-cons-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          border-top: 1px solid var(--border-color);
          padding-top: 30px;
        }
        .pros-box h4, .cons-box h4 {
          font-size: 1.05rem;
          margin-bottom: 12px;
        }
        .pros-box h4 { color: #34d399; }
        .cons-box h4 { color: #f87171; }
        .pros-box ul, .cons-box ul {
          list-style: none;
        }
        .pros-box li, .cons-box li {
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }
        .detail-related-section {
          margin-top: 60px;
        }
      `}</style>
    </div>
  );
}
