import React from 'react';

export default function ProductCard({ product, onViewDetails, onAddToCart }) {
  const pkrPrice = product.price_pkr || Math.round(product.price_usd * 278);

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) stars.push('⭐');
      else if (i === fullStars + 1 && hasHalf) stars.push('✨'); // represented as star for simplicity
      else stars.push('☆');
    }
    return stars.join('');
  };

  return (
    <div className="glass-card product-card" onClick={() => onViewDetails(product)}>
      <div className="product-img-wrapper">
        {product.isFeatured && <span className="badge badge-featured card-badge">Featured</span>}
        {product.isTrending && <span className="badge badge-trending card-badge second">Trending</span>}
        <img 
          src={product.images?.[0]?.url || 'https://via.placeholder.com/300'} 
          alt={product.title} 
          className="product-img"
        />
      </div>

      <div className="product-info">
        <span className="product-category">{product.category?.name || 'Item'}</span>
        <h3 className="product-title">{product.title}</h3>
        
        <div className="product-rating">
          <span className="stars">{renderStars(product.rating)}</span>
          <span className="review-count">({product.reviewCount || 0})</span>
        </div>

        <div className="product-pricing">
          <span className="price-usd">${product.price_usd}</span>
          <span className="price-pkr">Rs. {pkrPrice.toLocaleString()}</span>
        </div>

        <div className="product-card-actions" onClick={(e) => e.stopPropagation()}>
          <button className="btn btn-secondary btn-sm" onClick={() => onViewDetails(product)}>
            Details
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onAddToCart(product)}>
            + Cart
          </button>
        </div>
      </div>
      <style>{`
        .product-card {
          cursor: pointer;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .product-img-wrapper {
          position: relative;
          height: 220px;
          background: rgba(255, 255, 255, 0.02);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .product-img {
          max-height: 80%;
          max-width: 80%;
          object-fit: contain;
          transition: var(--transition-smooth);
        }
        .product-card:hover .product-img {
          transform: scale(1.08);
        }
        .card-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: 1;
        }
        .card-badge.second {
          left: auto;
          right: 12px;
        }
        .product-info {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .product-category {
          font-size: 0.75rem;
          color: var(--accent-color);
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.05em;
          margin-bottom: 6px;
        }
        .product-title {
          font-size: 1.05rem;
          font-weight: 600;
          margin-bottom: 8px;
          color: var(--text-primary);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          height: 2.8rem;
          line-height: 1.4;
        }
        .product-rating {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 12px;
          font-size: 0.85rem;
        }
        .product-rating .stars {
          color: var(--amazon-gold);
        }
        .product-rating .review-count {
          color: var(--text-secondary);
        }
        .product-pricing {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin-top: auto;
          margin-bottom: 16px;
        }
        .price-usd {
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .price-pkr {
          font-size: 0.9rem;
          color: var(--text-secondary);
          font-weight: 500;
        }
        .product-card-actions {
          display: flex;
          gap: 8px;
        }
        .product-card-actions .btn {
          flex: 1;
          padding: 8px 12px;
          font-size: 0.8rem;
        }
      `}</style>
    </div>
  );
}
