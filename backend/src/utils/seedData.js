require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const BlogPost = require('../models/BlogPost');
const Admin = require('../models/Admin');

const connectDB = require('../config/db');

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Gadgets and devices', isActive: true },
  { name: 'Kitchen', slug: 'kitchen', description: 'Kitchen appliances and tools', isActive: true },
  { name: 'Books', slug: 'books', description: 'Bestsellers and more', isActive: true },
  { name: 'Sports', slug: 'sports', description: 'Outdoor and sports equipment', isActive: true },
  { name: 'Beauty', slug: 'beauty', description: 'Beauty and personal care', isActive: true },
  { name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories', isActive: true }
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Product.deleteMany();
    await Category.deleteMany();
    await BlogPost.deleteMany();
    await Admin.deleteMany();

    console.log('Inserting admin...');
    await Admin.create({
      email: 'admin@store.com',
      password: 'Admin@123',
      name: 'Super Admin',
      role: 'superadmin'
    });

    console.log('Inserting categories...');
    const createdCategories = await Category.insertMany(categories);

    const products = [];
    let idCounter = 1;

    for (const category of createdCategories) {
      for (let i = 1; i <= 3; i++) {
        products.push({
          title: `${category.name} Product ${i}`,
          slug: `${category.slug}-product-${i}`,
          description: `Detailed description for ${category.name} Product ${i}. This is a great product.`,
          shortDescription: `Short desc for ${category.name} Product ${i}`,
          price_usd: Math.floor(Math.random() * 200) + 10,
          category: category._id,
          amazon_url: `https://amzn.to/placeholder-${idCounter++}`,
          images: [{ url: 'https://via.placeholder.com/300', public_id: `img-${idCounter}` }],
          rating: (Math.random() * 1.1 + 3.8).toFixed(1), // 3.8 to 4.9
          reviewCount: Math.floor(Math.random() * 500),
          pros: ['Durable', 'High quality'],
          cons: ['A bit expensive'],
          tags: [category.name.toLowerCase(), 'sale', 'new'],
          isFeatured: Math.random() > 0.8,
          isTrending: Math.random() > 0.8
        });
      }
    }

    console.log('Inserting products...');
    await Product.insertMany(products);

    console.log('Inserting blog posts...');
    const posts = [
      {
        title: 'Top 10 Gadgets for 2024',
        slug: 'top-10-gadgets-2024',
        content: '<p>Here are the top 10 gadgets you must have this year...</p>',
        excerpt: 'Discover the best gadgets of 2024.',
        author: { name: 'Admin', avatar: 'https://via.placeholder.com/50' },
        tags: ['electronics', 'gadgets'],
        category: 'Tech',
        isPublished: true,
        publishedAt: new Date()
      },
      {
        title: 'Kitchen Essentials for Every Home',
        slug: 'kitchen-essentials-home',
        content: '<p>A complete guide to outfitting your kitchen.</p>',
        excerpt: 'Must-have tools for your kitchen.',
        author: { name: 'Admin', avatar: 'https://via.placeholder.com/50' },
        tags: ['kitchen', 'home'],
        category: 'Home & Kitchen',
        isPublished: true,
        publishedAt: new Date()
      },
      {
        title: 'Fitness Gear Guide',
        slug: 'fitness-gear-guide',
        content: '<p>Get in shape with the best fitness gear available on Amazon.</p>',
        excerpt: 'Top sports and fitness equipment.',
        author: { name: 'Admin', avatar: 'https://via.placeholder.com/50' },
        tags: ['sports', 'fitness'],
        category: 'Health',
        isPublished: true,
        publishedAt: new Date()
      }
    ];

    await BlogPost.insertMany(posts);

    console.log('Data seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
