import React, { useState, useEffect, useRef } from 'react';
import { apiCall } from '../config/api';

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "Hello! I am AffiliateBot, your personal fashion and shopping assistant at Fashion Finds Hub. Ask me anything about our premium products, or click one of the quick options below!",
      products: [],
      isFirst: true
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, open]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!textToSend) setInput('');

    // Add user message
    const userMsg = { role: 'user', text, products: [] };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await apiCall('/chatbot', {
        method: 'POST',
        body: JSON.stringify({ message: text })
      });

      // Add bot message
      setMessages(prev => [...prev, {
        role: 'bot',
        text: res.reply || "Here is what I found for you!",
        products: res.products || []
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'bot',
        text: "Sorry, something went wrong. Please try again!",
        products: []
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickClick = (q) => {
    handleSend(q);
  };

  return (
    <div className="chatbot-wrapper">
      {/* Floating Chat Bubble Button */}
      <button 
        className={`chat-bubble-btn ${open ? 'active' : ''}`} 
        onClick={() => setOpen(!open)}
        title="Chat with AffiliateBot"
      >
        {open ? (
          <span className="close-icon">✕</span>
        ) : (
          <svg viewBox="0 0 24 24" className="chat-icon">
            <path fill="currentColor" d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
          </svg>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="chat-window-container">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-header-left">
              <div className="chat-avatar">A</div>
              <div className="chat-header-info">
                <h4>AffiliateBot</h4>
                <p><span>●</span> Online</p>
              </div>
            </div>
            <button className="chat-close-btn" onClick={() => setOpen(false)}>✕</button>
          </div>

          {/* Messages Body */}
          <div className="chat-body">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-message-row ${msg.role === 'user' ? 'user-row' : 'bot-row'}`}>
                {msg.role === 'bot' && (
                  <div className="bot-avatar-circle">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                    </svg>
                  </div>
                )}
                
                <div className="chat-bubble-wrapper">
                  <div className={`chat-bubble ${msg.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                    <p>{msg.text}</p>
                  </div>

                  {/* Render Product Cards inside chatbot */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="chat-products-list">
                      {msg.products.map(prod => {
                        const imgUrl = prod.images?.[0]?.url || prod.image_url || 'https://via.placeholder.com/300';
                        return (
                          <a 
                            key={prod._id}
                            href={prod.amazon_url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="chat-product-card"
                          >
                            <img src={imgUrl} alt={prod.title} className="chat-prod-img" />
                            <div className="chat-prod-details">
                              <h5 className="chat-prod-title">{prod.title}</h5>
                              <div className="chat-prod-meta">
                                <span className="chat-prod-stars">⭐ {prod.rating || 4.5} ★</span>
                                <span className="chat-prod-price">${prod.price_usd}</span>
                              </div>
                            </div>
                            <span className="chat-buy-btn">Buy →</span>
                          </a>
                        );
                      })}
                    </div>
                  )}

                  {/* Render Quick Question Chips (Only under first bot message) */}
                  {msg.isFirst && (
                    <div className="quick-chips-container">
                      <button className="quick-chip" onClick={() => handleQuickClick("Best earbuds under $50")}>Best earbuds under $50</button>
                      <button className="quick-chip" onClick={() => handleQuickClick("Top rated air fryers")}>Top rated air fryers</button>
                      <button className="quick-chip" onClick={() => handleQuickClick("Best laptop for students")}>Best laptop for students</button>
                      <button className="quick-chip" onClick={() => handleQuickClick("Cheap phone accessories")}>Cheap phone accessories</button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Bouncing Dots Loading Indicator */}
            {loading && (
              <div className="chat-message-row bot-row">
                <div className="bot-avatar-circle">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                  </svg>
                </div>
                <div className="chat-bubble bot-bubble typing-bubble">
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Footer */}
          <form className="chat-footer" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
            <input 
              type="text" 
              placeholder="Ask AffiliateBot a question..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button className="chat-send-btn" type="submit" disabled={loading || !input.trim()}>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Standalone Modular Styling */}
      <style>{`
        .chatbot-wrapper {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 1000;
          font-family: 'Outfit', sans-serif;
        }

        /* Floating Bubble */
        .chat-bubble-btn {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: #FF9900;
          color: white;
          box-shadow: 0 4px 15px rgba(255, 153, 0, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          outline: none;
        }

        .chat-bubble-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 20px rgba(255, 153, 0, 0.6);
        }

        .chat-bubble-btn.active {
          background: #131921;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }

        .chat-icon {
          width: 26px;
          height: 26px;
        }

        .close-icon {
          font-size: 20px;
          font-weight: bold;
        }

        /* Chat Window */
        .chat-window-container {
          position: absolute;
          bottom: 72px;
          right: 0;
          width: 360px;
          height: 500px;
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.25);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          animation: slideUpFade 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          border: 1px solid rgba(0, 0, 0, 0.05);
        }

        @keyframes slideUpFade {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        /* Header */
        .chat-header {
          background: #131921;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .chat-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .chat-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #FF9900;
          color: #131921;
          font-weight: 800;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chat-header-info h4 {
          color: white;
          font-size: 0.95rem;
          font-weight: 600;
          margin: 0;
          line-height: 1.2;
        }

        .chat-header-info p {
          color: #9ca3af;
          font-size: 0.75rem;
          margin: 2px 0 0 0;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .chat-header-info p span {
          color: #FF9900;
          font-size: 8px;
        }

        .chat-close-btn {
          color: #9ca3af;
          font-size: 18px;
          transition: color 0.2s;
        }

        .chat-close-btn:hover {
          color: white;
        }

        /* Chat Body */
        .chat-body {
          flex: 1;
          padding: 16px;
          overflow-y: auto;
          background: #f8fafc;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .chat-message-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          max-width: 85%;
        }

        .user-row {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .bot-row {
          align-self: flex-start;
        }

        .bot-avatar-circle {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #131921;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 4px;
        }

        .chat-bubble-wrapper {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .chat-bubble {
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 0.85rem;
          line-height: 1.4;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }

        .user-bubble {
          background: #FF9900;
          color: #131921;
          font-weight: 500;
          border-bottom-right-radius: 2px;
        }

        .bot-bubble {
          background: #ffffff;
          color: #334155;
          border: 1px solid #e2e8f0;
          border-bottom-left-radius: 2px;
        }

        /* Product Card inside chatbot */
        .chat-products-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 4px;
        }

        .chat-product-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: inherit;
          transition: all 0.2s;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }

        .chat-product-card:hover {
          border-color: #FF9900;
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(255, 153, 0, 0.1);
        }

        .chat-prod-img {
          width: 44px;
          height: 44px;
          object-fit: contain;
          border-radius: 6px;
          background: #f8fafc;
          flex-shrink: 0;
        }

        .chat-prod-details {
          flex: 1;
          min-width: 0;
        }

        .chat-prod-title {
          font-size: 0.78rem;
          font-weight: 600;
          color: #1e293b;
          margin: 0 0 3px 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chat-prod-meta {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .chat-prod-stars {
          font-size: 0.7rem;
          color: #ff9900;
          font-weight: 600;
        }

        .chat-prod-price {
          font-size: 0.72rem;
          color: #dc2626;
          font-weight: 700;
        }

        .chat-buy-btn {
          font-size: 0.75rem;
          font-weight: 700;
          color: #FF9900;
          padding: 4px 8px;
          border-radius: 6px;
          background: rgba(255, 153, 0, 0.08);
          border: 1px solid rgba(255, 153, 0, 0.15);
          flex-shrink: 0;
          transition: all 0.2s;
        }

        .chat-product-card:hover .chat-buy-btn {
          background: #FF9900;
          color: #131921;
        }

        /* Quickchips */
        .quick-chips-container {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 6px;
          max-width: 320px;
        }

        .quick-chip {
          font-size: 0.75rem;
          color: #FF9900;
          border: 1px solid rgba(255, 153, 0, 0.35);
          background: #ffffff;
          padding: 6px 10px;
          border-radius: 20px;
          transition: all 0.2s;
          font-weight: 500;
        }

        .quick-chip:hover {
          background: rgba(255, 153, 0, 0.06);
          border-color: #FF9900;
          transform: translateY(-1px);
        }

        /* Typing Bouncing Dots */
        .typing-bubble {
          padding: 12px 16px;
          display: flex;
          align-items: center;
        }

        .typing-dots {
          display: flex;
          gap: 4px;
          align-items: center;
        }

        .typing-dots span {
          width: 6px;
          height: 6px;
          background: #94a3b8;
          border-radius: 50%;
          display: inline-block;
          animation: bounce 1.4s infinite ease-in-out both;
        }

        .typing-dots span:nth-child(1) {
          animation-delay: -0.32s;
        }

        .typing-dots span:nth-child(2) {
          animation-delay: -0.16s;
        }

        @keyframes bounce {
          0%, 80%, 100% { 
            transform: scale(0);
          } 40% { 
            transform: scale(1.0);
          }
        }

        /* Chat Input Footer */
        .chat-footer {
          padding: 10px 14px;
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .chat-footer input {
          flex: 1;
          border: 1px solid #cbd5e1;
          border-radius: 24px;
          padding: 10px 16px;
          font-size: 0.82rem;
          color: #334155;
          outline: none;
          transition: border-color 0.2s;
          background: #f8fafc;
        }

        .chat-footer input:focus {
          border-color: #FF9900;
          background: #ffffff;
        }

        .chat-send-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #FF9900;
          color: #131921;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .chat-send-btn:disabled {
          background: #e2e8f0;
          color: #94a3b8;
          cursor: not-allowed;
        }

        .chat-send-btn:not(:disabled):hover {
          transform: scale(1.05);
          box-shadow: 0 2px 8px rgba(255, 153, 0, 0.3);
        }
      `}</style>
    </div>
  );
}
