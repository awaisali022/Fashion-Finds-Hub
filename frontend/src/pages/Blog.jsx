import React, { useState, useEffect } from 'react';
import { apiCall } from '../config/api';

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [activePost, setActivePost] = useState(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await apiCall('/blog');
        setBlogs(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchBlogs();
  }, []);

  const openPost = async (post) => {
    try {
      const detail = await apiCall(`/blog/slug/${post.slug}`);
      setActivePost(detail.data);
    } catch (err) {
      console.error(err);
      setActivePost(post); // Fallback
    }
  };

  return (
    <div className="container blog-container">
      {activePost ? (
        /* Blog Reader View */
        <div className="blog-reader-view glass-card">
          <button className="btn btn-secondary btn-back" onClick={() => setActivePost(null)}>
            ← Back to Articles
          </button>
          
          <div 
            className="reader-hero" 
            style={{ backgroundImage: `url(${activePost.featuredImage || 'https://via.placeholder.com/800x400'})` }}
          >
            <div className="reader-hero-overlay">
              <span className="blog-tag">{activePost.category || 'Guides'}</span>
              <h1>{activePost.title}</h1>
              <div className="post-meta">
                <span>By {activePost.author?.name || 'Admin'}</span> • 
                <span>{new Date(activePost.publishedAt || activePost.createdAt).toLocaleDateString()}</span> • 
                <span>📖 {activePost.readTime || 5} min read</span> • 
                <span>👁️ {activePost.views || 0} views</span>
              </div>
            </div>
          </div>

          <div className="post-body container">
            <div 
              className="rich-html-content"
              dangerouslySetInnerHTML={{ __html: activePost.content }}
            />
          </div>
        </div>
      ) : (
        /* Grid Articles List */
        <div className="blog-list-view">
          <div className="blog-header">
            <h1>Expert <span className="text-gradient">Reviews & Guides</span></h1>
            <p>Our editorial team researches and recommends high-end products to upgrade your life.</p>
          </div>

          <div className="blog-grid">
            {blogs.map(post => (
              <div key={post._id} className="glass-card blog-card" onClick={() => openPost(post)}>
                <div 
                  className="blog-card-img" 
                  style={{ backgroundImage: `url(${post.featuredImage || 'https://via.placeholder.com/400x200'})` }}
                ></div>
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
        </div>
      )}

      <style>{`
        .blog-container {
          margin-top: 40px;
        }
        .blog-header {
          margin-bottom: 40px;
        }
        .blog-header h1 {
          font-size: 2.2rem;
          font-weight: 800;
        }
        .blog-header p {
          color: var(--text-secondary);
        }
        .btn-back {
          margin-bottom: 24px;
        }
        .blog-reader-view {
          padding: 30px;
          border-radius: 20px;
        }
        .reader-hero {
          height: 380px;
          border-radius: 12px;
          background-size: cover;
          background-position: center;
          position: relative;
          overflow: hidden;
          margin-bottom: 30px;
        }
        .reader-hero-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(11, 15, 25, 0.95) 0%, transparent 100%);
          padding: 40px;
        }
        .reader-hero-overlay h1 {
          font-size: 2.2rem;
          font-weight: 800;
          margin: 10px 0;
        }
        .post-meta {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        .post-body {
          max-width: 800px;
          margin: 0 auto;
          line-height: 1.8;
          color: var(--text-primary);
        }
        .rich-html-content p {
          margin-bottom: 20px;
        }
      `}</style>
    </div>
  );
}
