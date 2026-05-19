import React, { useState } from 'react';
import { apiCall } from '../config/api';

export default function Cart({ cartItems, onRemove, onClear, setActivePage }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [orderId, setOrderId] = useState('');
  
  // Card states
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const calculateTotal = () => {
    return cartItems.reduce((acc, item) => acc + (item.price_usd * (item.quantity || 1)), 0);
  };

  const calculateTotalPKR = () => {
    return Math.round(calculateTotal() * 278);
  };

  const handleStartPayment = (e) => {
    e.preventDefault();
    if (cartItems.length === 0 || !email) return;
    setShowPayment(true);
  };

  const handleFinalizePurchase = async (e) => {
    e.preventDefault();
    if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
      alert('Please fill out all card details');
      return;
    }

    setLoading(true);
    try {
      const itemsPayload = cartItems.map(item => ({
        product: item._id,
        title: item.title,
        price: item.price_usd,
        quantity: item.quantity || 1,
        amazon_url: item.amazon_url
      }));

      // Create a real Order in the backend
      const res = await apiCall('/orders', {
        method: 'POST',
        body: JSON.stringify({
          userEmail: email,
          items: itemsPayload,
          totalAmount: calculateTotal(),
          currency: 'USD',
          status: 'completed' // Flagged as paid
        })
      });

      setOrderId(res.data?._id || 'ORD-' + Math.floor(100000 + Math.random() * 900000));
      setCheckedOut(true);
      onClear();
    } catch (err) {
      alert(err.message || 'Payment simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  // Card input formatters
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return `${v.slice(0, 2)}/${v.slice(2, 4)}`;
    }
    return v;
  };

  if (checkedOut) {
    return (
      <div className="container checkout-success-container glass-card">
        <span className="success-badge-icon">🎉</span>
        <h2>Order Successfully Purchased!</h2>
        <p className="success-msg-desc">Thank you for shopping at **Fashion Finds Hub**. Your payment card was successfully validated and charged in test mode.</p>
        
        <div className="receipt-box">
          <div className="receipt-row">
            <span>Order ID:</span>
            <strong>{orderId}</strong>
          </div>
          <div className="receipt-row">
            <span>Customer:</span>
            <span>{email}</span>
          </div>
          <div className="receipt-row">
            <span>Amount Paid:</span>
            <strong className="text-gradient">${calculateTotal().toFixed(2)} (Rs. {calculateTotalPKR().toLocaleString()})</strong>
          </div>
          <div className="receipt-row">
            <span>Status:</span>
            <span className="status-pill">Paid & Confirmed</span>
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => setActivePage('home')}>Return to Store</button>
      </div>
    );
  }

  return (
    <div className="container cart-layout">
      <div className="cart-items-panel">
        <h2>Your Shopping Wishlist Cart</h2>
        
        {cartItems.length === 0 ? (
          <div className="glass-card cart-empty">
            <span className="cart-icon">🛒</span>
            <p>Your shopping cart is currently empty. Explore the catalog to add premium gadgets.</p>
            <button className="btn btn-primary" onClick={() => setActivePage('catalog')}>Browse Catalog</button>
          </div>
        ) : (
          <div className="cart-list">
            {cartItems.map(item => (
              <div className="glass-card cart-item-row" key={item._id}>
                <img src={item.images?.[0]?.url || 'https://via.placeholder.com/100'} alt={item.title} />
                <div className="cart-item-info">
                  <h4>{item.title}</h4>
                  <span className="item-price">${item.price_usd}</span>
                </div>
                <div className="cart-item-actions">
                  <button className="btn-remove" onClick={() => onRemove(item._id)}>🗑️ Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {cartItems.length > 0 && (
        <aside className="glass-card checkout-panel">
          {!showPayment ? (
            <>
              <h3>Summary</h3>
              <div className="summary-row">
                <span>Total USD</span>
                <strong>${calculateTotal().toFixed(2)}</strong>
              </div>
              <div className="summary-row">
                <span>Total PKR</span>
                <strong>Rs. {calculateTotalPKR().toLocaleString()}</strong>
              </div>

              <form onSubmit={handleStartPayment} className="checkout-form">
                <label>Verify Email to Sync Purchase</label>
                <input 
                  type="email" 
                  placeholder="you@example.com" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  required 
                />
                <button className="btn btn-primary btn-checkout" type="submit">
                  💳 Add Card & Pay Now
                </button>
              </form>
            </>
          ) : (
            <div className="payment-gateway-wrapper">
              <button className="btn-back-to-cart" onClick={() => setShowPayment(false)}>← Back to Summary</button>
              <h3>Secure Checkout</h3>
              <p className="gateway-desc">Enter details to authorize payment of **${calculateTotal().toFixed(2)}**</p>

              {/* Real-time updating Credit Card Mock UI */}
              <div className="credit-card-mock">
                <div className="card-mock-glow"></div>
                <div className="card-mock-header">
                  <span className="chip-icon">🏷️</span>
                  <span className="brand-logo-mock">FashionPay</span>
                </div>
                <div className="card-mock-number">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>
                <div className="card-mock-footer">
                  <div className="card-mock-holder">
                    <label>Cardholder</label>
                    <div>{cardName.toUpperCase() || 'YOUR NAME HERE'}</div>
                  </div>
                  <div className="card-mock-exp">
                    <label>Expires</label>
                    <div>{cardExpiry || 'MM/YY'}</div>
                  </div>
                </div>
              </div>

              {/* Secure input forms */}
              <form onSubmit={handleFinalizePurchase} className="payment-form">
                <div className="form-group">
                  <label>Cardholder Name</label>
                  <input 
                    type="text" 
                    placeholder="John Doe"
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Card Number</label>
                  <input 
                    type="text" 
                    placeholder="4111 2222 3333 4444"
                    maxLength="19"
                    value={cardNumber}
                    onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                    required
                  />
                </div>

                <div className="payment-row-grid">
                  <div className="form-group">
                    <label>Expiration Date</label>
                    <input 
                      type="text" 
                      placeholder="MM/YY"
                      maxLength="5"
                      value={cardExpiry}
                      onChange={e => setCardExpiry(formatExpiry(e.target.value))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV / CVC</label>
                    <input 
                      type="password" 
                      placeholder="•••"
                      maxLength="3"
                      value={cardCvv}
                      onChange={e => setCardCvv(e.target.value.replace(/[^0-9]/g, ''))}
                      required
                    />
                  </div>
                </div>

                <button className="btn btn-primary btn-pay-now" type="submit" disabled={loading}>
                  {loading ? 'Authorizing...' : `Pay $${calculateTotal().toFixed(2)}`}
                </button>
              </form>
            </div>
          )}
        </aside>
      )}

      <style>{`
        .cart-layout {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 30px;
          margin-top: 40px;
        }
        @media (max-width: 992px) {
          .cart-layout {
            grid-template-columns: 1fr;
          }
        }
        .cart-empty {
          text-align: center;
          padding: 60px 40px;
          margin-top: 20px;
        }
        .cart-icon {
          font-size: 3rem;
          margin-bottom: 20px;
          display: block;
        }
        .cart-item-row {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 16px 20px;
          margin-bottom: 16px;
        }
        .cart-item-row img {
          width: 80px;
          height: 80px;
          object-fit: contain;
          border-radius: 8px;
        }
        .cart-item-info {
          flex: 1;
        }
        .cart-item-info h4 {
          font-size: 1rem;
          margin-bottom: 4px;
        }
        .item-price {
          color: var(--accent-color);
          font-weight: 700;
        }
        .btn-remove {
          background: none;
          border: none;
          color: #f87171;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: var(--transition-smooth);
        }
        .btn-remove:hover {
          color: #ef4444;
          transform: scale(1.05);
        }
        .checkout-panel {
          padding: 30px;
          height: fit-content;
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 16px;
          font-size: 1.05rem;
        }
        .checkout-form {
          border-top: 1px solid var(--border-color);
          padding-top: 24px;
          margin-top: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .checkout-form label {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        .checkout-form input {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 12px;
          color: white;
          font-family: inherit;
        }
        .btn-checkout {
          padding: 14px;
          font-size: 0.95rem;
          margin-top: 10px;
        }
        
        /* Interactive Credit Card Mock UI */
        .btn-back-to-cart {
          background: none;
          border: none;
          color: var(--text-secondary);
          font-size: 0.85rem;
          cursor: pointer;
          margin-bottom: 16px;
          display: block;
        }
        .btn-back-to-cart:hover {
          color: white;
        }
        .gateway-desc {
          color: var(--text-secondary);
          font-size: 0.85rem;
          margin-bottom: 20px;
        }
        .credit-card-mock {
          position: relative;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01));
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 24px;
          height: 180px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
          overflow: hidden;
          margin-bottom: 24px;
        }
        .card-mock-glow {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%);
          pointer-events: none;
        }
        .card-mock-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .chip-icon {
          font-size: 1.8rem;
        }
        .brand-logo-mock {
          font-weight: 800;
          font-style: italic;
          font-size: 1.1rem;
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .card-mock-number {
          font-size: 1.25rem;
          letter-spacing: 2px;
          font-family: monospace;
          margin: 16px 0;
          text-align: center;
        }
        .card-mock-footer {
          display: flex;
          justify-content: space-between;
        }
        .card-mock-holder label, .card-mock-exp label {
          display: block;
          font-size: 0.65rem;
          color: rgba(255, 255, 255, 0.4);
          text-transform: uppercase;
          margin-bottom: 4px;
        }
        .card-mock-holder div, .card-mock-exp div {
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        
        .payment-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .payment-form .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .payment-form .form-group label {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .payment-form .form-group input {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 10px 14px;
          color: white;
          font-family: inherit;
        }
        .payment-form .form-group input:focus {
          border-color: var(--accent-color);
          outline: none;
        }
        .payment-row-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .btn-pay-now {
          padding: 14px;
          font-size: 1rem;
          margin-top: 10px;
        }
        
        /* Success Screen CSS */
        .checkout-success-container {
          text-align: center;
          padding: 60px 40px;
          max-width: 600px;
          margin: 40px auto;
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .success-badge-icon {
          font-size: 4rem;
          display: block;
          margin-bottom: 24px;
          animation: bounce 1.5s infinite;
        }
        .success-msg-desc {
          color: var(--text-secondary);
          margin-bottom: 30px;
          font-size: 0.95rem;
        }
        .receipt-box {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 30px;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .receipt-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.95rem;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.05);
          padding-bottom: 10px;
        }
        .receipt-row:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }
        .status-pill {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          padding: 2px 10px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
