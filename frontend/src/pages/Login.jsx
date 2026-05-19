import React, { useState } from 'react';
import { apiCall } from '../config/api';

export default function Login({ setActivePage }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (isRegister) {
        // Sign Up / Registration flow
        await apiCall('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password })
        });
        
        setSuccess('Registration successful! Please sign in with your new account.');
        setIsRegister(false); // Switch to Login screen
        setName('');
        setPassword('');
      } else {
        // Sign In / Login flow
        const res = await apiCall('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        // Save token and admin details
        localStorage.setItem('adminToken', res.token);
        localStorage.setItem('adminData', JSON.stringify(res.admin));
        
        // Redirect to admin dashboard
        setActivePage('admin');
        window.location.reload();
      }
    } catch (err) {
      setError(err.message || 'Action failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    setIsRegister(!isRegister);
    setError('');
    setSuccess('');
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="container login-container">
      <div className="glass-card login-card">
        <h2>
          {isRegister ? 'Admin ' : 'Admin '}
          <span className="text-gradient">
            {isRegister ? 'Portal Registration' : 'Portal Login'}
          </span>
        </h2>
        <p className="login-subtitle">
          {isRegister 
            ? 'Create your administrative credentials. Registered accounts sync directly with Supabase Cloud.' 
            : 'Access your live telemetry stats, update product lists, and check subscribers.'}
        </p>

        {error && <p className="error-banner">⚠️ {error}</p>}
        {success && <p className="success-banner">✅ {success}</p>}

        <form onSubmit={handleSubmit} className="login-form">
          {isRegister && (
            <div className="form-group">
              <label>Full Display Name</label>
              <input 
                type="text" 
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
                required 
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              placeholder="admin@store.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required 
            />
          </div>

          <button className="btn btn-primary btn-login" type="submit" disabled={loading}>
            {loading 
              ? (isRegister ? 'Registering...' : 'Authenticating...') 
              : (isRegister ? 'Create Admin Account' : 'Sign In')}
          </button>
        </form>

        <div className="login-toggle-container">
          <p onClick={handleToggle} className="toggle-link">
            {isRegister 
              ? 'Already have an admin account? Sign In here' 
              : "Don't have an admin account yet? Register here"}
          </p>
        </div>
      </div>

      <style>{`
        .login-container {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 60px 0;
        }
        .login-card {
          width: 100%;
          max-width: 450px;
          padding: 40px;
        }
        .login-card h2 {
          font-size: 1.6rem;
          font-weight: 700;
          margin-bottom: 8px;
        }
        .login-subtitle {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 24px;
          line-height: 1.4;
        }
        .error-banner {
          background: rgba(239, 68, 68, 0.15);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 0.85rem;
          margin-bottom: 20px;
          font-weight: 500;
        }
        .success-banner {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          border: 1px solid rgba(16, 185, 129, 0.2);
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 0.85rem;
          margin-bottom: 20px;
          font-weight: 500;
        }
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-group label {
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 600;
        }
        .form-group input {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 12px;
          color: white;
          font-family: inherit;
        }
        .form-group input:focus {
          outline: none;
          border-color: var(--accent-color);
        }
        .btn-login {
          margin-top: 10px;
          padding: 12px;
        }
        .login-toggle-container {
          margin-top: 24px;
          text-align: center;
        }
        .toggle-link {
          font-size: 0.85rem;
          color: var(--accent-color);
          cursor: pointer;
          font-weight: 600;
          transition: var(--transition-smooth);
        }
        .toggle-link:hover {
          color: #34d399;
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
