import React, { useState } from 'react';
import { apiCall } from '../config/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      await apiCall('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setStatus({ type: 'success', message: 'Thanks for subscribing! Check your inbox soon.' });
      setEmail('');
    } catch (error) {
      setStatus({ type: 'error', message: error.message || 'Subscription failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="footer-glass">
      <div className="container footer-grid">
        <div className="footer-brand">
          <h3>🛍️ <span className="text-gradient">Fashion Finds Hub</span></h3>
          <p>We source, review, and curate the highest quality Amazon items so you make informed, stellar purchase choices. Supported by real e-commerce metrics.</p>
        </div>

        <div className="footer-links">
          <h4>Navigation</h4>
          <ul>
            <li>Home</li>
            <li>Products</li>
            <li>Blog</li>
            <li>Terms & Disclosures</li>
          </ul>
        </div>

        <div className="footer-newsletter">
          <h4>Stay Updated</h4>
          <p>Get exclusive alerts on deals, price drops, and rich tech reviews.</p>
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <input 
              type="email" 
              placeholder="Enter your email..." 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? '...' : 'Subscribe'}
            </button>
          </form>
          {status.message && (
            <p className={`status-msg ${status.type}`}>{status.message}</p>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 Amazon Affiliate E-Commerce Portal. Powered by Node.js, Mongoose, and Supabase. Amazon affiliate links generate a commission for purchases.</p>
      </div>
      <style>{`
        .footer-glass {
          background: var(--bg-secondary);
          border-top: 1px solid var(--border-color);
          padding: 60px 0 30px;
          margin-top: 80px;
        }
        .footer-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr 2fr;
          gap: 40px;
          margin-bottom: 40px;
        }
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr;
          }
        }
        .footer-brand h3 {
          font-size: 1.3rem;
          font-weight: 700;
          margin-bottom: 16px;
        }
        .footer-brand p {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        .footer-links h4, .footer-newsletter h4 {
          font-size: 1.1rem;
          margin-bottom: 20px;
          color: var(--text-primary);
        }
        .footer-links ul {
          list-style: none;
        }
        .footer-links li {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 10px;
          cursor: pointer;
          transition: var(--transition-smooth);
        }
        .footer-links li:hover {
          color: var(--accent-color);
          transform: translateX(3px);
        }
        .footer-newsletter p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 16px;
        }
        .newsletter-form {
          display: flex;
          gap: 10px;
        }
        .newsletter-form input {
          flex: 1;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          padding: 10px 16px;
          color: white;
          font-family: inherit;
        }
        .newsletter-form input:focus {
          outline: none;
          border-color: var(--accent-color);
        }
        .status-msg {
          font-size: 0.85rem;
          margin-top: 10px;
          font-weight: 500;
        }
        .status-msg.success { color: #34d399; }
        .status-msg.error { color: #f87171; }
        .footer-bottom {
          border-top: 1px solid var(--border-color);
          padding-top: 24px;
          text-align: center;
          color: var(--text-secondary);
          font-size: 0.8rem;
        }
      `}</style>
    </footer>
  );
}
