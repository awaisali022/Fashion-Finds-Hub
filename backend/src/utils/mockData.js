const mockCategories = [
  { _id: 'mock_cat_1', name: 'Electronics', slug: 'electronics', description: 'Gadgets and devices', isActive: true },
  { _id: 'mock_cat_2', name: 'Kitchen', slug: 'kitchen', description: 'Kitchen appliances and tools', isActive: true },
  { _id: 'mock_cat_3', name: 'Books', slug: 'books', description: 'Bestsellers and more', isActive: true },
  { _id: 'mock_cat_4', name: 'Sports', slug: 'sports', description: 'Outdoor and sports equipment', isActive: true },
  { _id: 'mock_cat_5', name: 'Beauty', slug: 'beauty', description: 'Beauty and personal care', isActive: true },
  { _id: 'mock_cat_6', name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories', isActive: true }
];

const mockProducts = [
  {
    _id: 'mock_prod_1',
    title: 'Sony WH-1000XM4 Wireless Headphones',
    slug: 'sony-wh-1000xm4-wireless-headphones',
    description: 'Industry leading noise canceling wireless headphones with smart listening technology.',
    shortDescription: 'Sony Active Noise Canceling Headphones',
    price_usd: 248,
    category: mockCategories[0],
    amazon_url: 'https://amzn.to/placeholder-1',
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', public_id: 'img-1' }],
    rating: 4.8,
    reviewCount: 1420,
    pros: ['Superb noise cancelation', 'Great battery life'],
    cons: ['Slightly bulky carry case'],
    isFeatured: true,
    isTrending: true,
    clickCount: 154
  },
  {
    _id: 'mock_prod_2',
    title: 'Instant Pot Duo 7-in-1 Smart Cooker',
    slug: 'instant-pot-duo-smart-cooker',
    description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker and warmer.',
    shortDescription: 'Multi-functional smart cooker',
    price_usd: 89,
    category: mockCategories[1],
    amazon_url: 'https://amzn.to/placeholder-2',
    images: [{ url: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=500', public_id: 'img-2' }],
    rating: 4.7,
    reviewCount: 3840,
    pros: ['Very versatile', 'Easy to clean'],
    cons: ['Needs cooking practice'],
    isFeatured: true,
    isTrending: false,
    clickCount: 88
  },
  {
    _id: 'mock_prod_3',
    title: 'Atomic Habits by James Clear',
    slug: 'atomic-habits-james-clear',
    description: 'An easy & proven way to build good habits & break bad ones.',
    shortDescription: 'Tiny changes, remarkable results',
    price_usd: 12,
    category: mockCategories[2],
    amazon_url: 'https://amzn.to/placeholder-3',
    images: [{ url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500', public_id: 'img-3' }],
    rating: 4.9,
    reviewCount: 12490,
    pros: ['Highly actionable', 'Clear prose'],
    cons: ['Some repetitive concepts'],
    isFeatured: false,
    isTrending: true,
    clickCount: 312
  },
  {
    _id: 'mock_prod_4',
    title: 'Spalding NBA Street Basketball',
    slug: 'spalding-nba-street-basketball',
    description: 'Premium outdoor rubber basketball engineered for street games.',
    shortDescription: 'Spalding outdoor street basketball',
    price_usd: 24,
    category: mockCategories[3],
    amazon_url: 'https://amzn.to/placeholder-4',
    images: [{ url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500', public_id: 'img-4' }],
    rating: 4.5,
    reviewCount: 520,
    pros: ['Excellent grip', 'Extremely durable'],
    cons: ['Must inflate manually'],
    isFeatured: false,
    isTrending: false,
    clickCount: 42
  }
];

const mockBlogs = [
  {
    _id: 'mock_blog_1',
    title: 'Top 10 Gadgets for 2026',
    slug: 'top-10-gadgets-2026',
    content: '<p>Discover the absolute best smart home and personal gadgets to upgrade your tech stack this year. From transparent display screens to noise canceling wearables, these are must-haves.</p>',
    excerpt: 'Discover the best smart home and tech gadgets of 2026.',
    featuredImage: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600',
    author: { name: 'Admin', avatar: 'https://via.placeholder.com/50' },
    tags: ['electronics', 'gadgets'],
    category: 'Tech Guides',
    isPublished: true,
    views: 412,
    publishedAt: new Date()
  },
  {
    _id: 'mock_blog_2',
    title: 'Kitchen Upgrades Worth the Price',
    slug: 'kitchen-upgrades-worth-price',
    content: '<p>A deep review on standard kitchen tools. We detail which smart air fryers, pressure cookers, and high-speed blenders actually save you cooking time and are worth the investment.</p>',
    excerpt: 'Must-have tools to elevate your culinary experience.',
    featuredImage: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600',
    author: { name: 'Admin', avatar: 'https://via.placeholder.com/50' },
    tags: ['kitchen', 'home'],
    category: 'Home & Kitchen',
    isPublished: true,
    views: 284,
    publishedAt: new Date()
  }
];

const mockSummary = {
  totalProducts: 24,
  totalClicks: 596,
  totalOrders: 48,
  topProducts: [
    { _id: 'mock_prod_3', title: 'Atomic Habits by James Clear', clickCount: 312 },
    { _id: 'mock_prod_1', title: 'Sony WH-1000XM4 Wireless Headphones', clickCount: 154 },
    { _id: 'mock_prod_2', title: 'Instant Pot Duo Smart Cooker', clickCount: 88 }
  ],
  clicksToday: 18,
  revenueEstimate: 149.20
};

module.exports = {
  mockCategories,
  mockProducts,
  mockBlogs,
  mockSummary
};
