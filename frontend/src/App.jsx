import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import AdminDashboard from './pages/AdminDashboard';
import Blog from './pages/Blog';
import Cart from './pages/Cart';
import Login from './pages/Login';
import ChatBot from './components/ChatBot';

function App() {
  const [activePage, setActivePage] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Manage Wishlist / Cart State
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('affiliateCart');
    return saved ? JSON.parse(saved) : [];
  });

  // Manage preset queries (Home search -> Catalog filter)
  const [catalogQuery, setCatalogQuery] = useState('');

  useEffect(() => {
    localStorage.setItem('affiliateCart', JSON.stringify(cartItems));
  }, [cartItems]);

  const handleAddToCart = (product) => {
    const exist = cartItems.find(item => item._id === product._id);
    if (exist) {
      setCartItems(cartItems.map(item => 
        item._id === product._id 
          ? { ...item, quantity: (item.quantity || 1) + 1 } 
          : item
      ));
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
    alert(`"${product.title}" added to wishlist cart!`);
  };

  const handleRemoveFromCart = (id) => {
    setCartItems(cartItems.filter(item => item._id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setActivePage('detail');
  };

  const handleSearchTrigger = () => {
    setCatalogQuery('');
  };

  return (
    <div className="app-container">
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        cartCount={cartItems.length}
        onSearchClick={handleSearchTrigger}
      />

      <main className="main-content">
        {activePage === 'home' && (
          <Home 
            onViewDetails={handleViewDetails}
            onAddToCart={handleAddToCart}
            setActivePage={setActivePage}
            setCatalogQuery={setCatalogQuery}
          />
        )}

        {activePage === 'catalog' && (
          <Catalog 
            onViewDetails={handleViewDetails}
            onAddToCart={handleAddToCart}
            queryPreset={catalogQuery}
            setQueryPreset={setCatalogQuery}
          />
        )}

        {activePage === 'detail' && (
          <ProductDetail 
            product={selectedProduct}
            onViewDetails={handleViewDetails}
            onAddToCart={handleAddToCart}
          />
        )}

        {activePage === 'blog' && (
          <Blog />
        )}

        {activePage === 'cart' && (
          <Cart 
            cartItems={cartItems}
            onRemove={handleRemoveFromCart}
            onClear={handleClearCart}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'login' && (
          <Login setActivePage={setActivePage} />
        )}

        {activePage === 'admin' && (
          <AdminDashboard />
        )}
      </main>

      <Footer />
      <ChatBot />
    </div>
  );
}

export default App;
