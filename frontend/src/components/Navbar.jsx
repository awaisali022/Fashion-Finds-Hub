import React from 'react';

export default function Navbar({ activePage, setActivePage, cartCount, onSearchClick }) {
  const isAdmin = !!localStorage.getItem('adminToken');

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    window.location.reload();
  };

  return (
    <nav className="glass-navbar">
      <div className="container nav-wrapper">
        <div className="nav-logo" onClick={() => setActivePage('home')}>
          <span className="logo-icon">🛍️</span>
          <span className="logo-text text-gradient">Fashion Finds Hub</span>
        </div>

        <ul className="nav-links">
          <li className={activePage === 'home' ? 'active' : ''} onClick={() => setActivePage('home')}>Home</li>
          <li className={activePage === 'catalog' ? 'active' : ''} onClick={() => setActivePage('catalog')}>Products</li>
          <li className={activePage === 'blog' ? 'active' : ''} onClick={() => setActivePage('blog')}>Blog</li>
          {isAdmin ? (
            <li className={activePage === 'admin' ? 'active' : ''} onClick={() => setActivePage('admin')}>Dashboard</li>
          ) : (
            <li className={activePage === 'login' ? 'active' : ''} onClick={() => setActivePage('login')}>Admin Access</li>
          )}
        </ul>

        <div className="nav-actions">
          <button className="nav-search-btn" onClick={() => { setActivePage('catalog'); onSearchClick && onSearchClick(); }}>
            🔍
          </button>
          
          <div className="cart-trigger" onClick={() => setActivePage('cart')}>
            <span className="cart-icon">🛒</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </div>

          {isAdmin && (
            <button className="btn btn-secondary btn-logout" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </div>
      <style>{`
        .glass-navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 80px;
          background: rgba(11, 15, 25, 0.7);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          z-index: 100;
          display: flex;
          align-items: center;
        }
        .nav-wrapper {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          font-weight: 800;
          font-size: 1.4rem;
        }
        .logo-icon {
          font-size: 1.6rem;
        }
        .nav-links {
          display: flex;
          gap: 32px;
          list-style: none;
        }
        .nav-links li {
          cursor: pointer;
          font-weight: 500;
          font-size: 1rem;
          color: var(--text-secondary);
          transition: var(--transition-smooth);
          position: relative;
        }
        .nav-links li:hover, .nav-links li.active {
          color: var(--text-primary);
        }
        .nav-links li::after {
          content: '';
          position: absolute;
          bottom: -6px;
          left: 0;
          width: 0;
          height: 2px;
          background: var(--accent-gradient);
          transition: var(--transition-smooth);
        }
        .nav-links li.active::after, .nav-links li:hover::after {
          width: 100%;
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .nav-search-btn {
          font-size: 1.2rem;
          color: var(--text-secondary);
          transition: var(--transition-smooth);
        }
        .nav-search-btn:hover {
          color: var(--text-primary);
          transform: scale(1.1);
        }
        .cart-trigger {
          position: relative;
          cursor: pointer;
          font-size: 1.4rem;
          transition: var(--transition-smooth);
        }
        .cart-trigger:hover {
          transform: scale(1.1);
        }
        .cart-badge {
          position: absolute;
          top: -8px;
          right: -8px;
          background: var(--accent-color);
          color: white;
          font-size: 0.7rem;
          font-weight: 700;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
        }
        .btn-logout {
          padding: 6px 12px;
          font-size: 0.85rem;
        }
      `}</style>
    </nav>
  );
}
