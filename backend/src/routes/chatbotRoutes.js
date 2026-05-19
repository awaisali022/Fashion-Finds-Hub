const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const mongoose = require('mongoose');
const slugify = require('slugify');

router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Please provide a message' });
    }

    // Extract search keywords (words longer than 3 chars)
    const keywords = message
      .replace(/[^\w\s]/g, "")
      .split(" ")
      .filter(w => w.length > 3);

    let products = [];
    let isFallbackSearch = false;

    if (mongoose.connection.readyState !== 1) {
      // --- OFFLINE MOCK MODE ---
      const { mockProducts } = require('../utils/mockData');
      
      // 1. Try strict keyword matching
      if (keywords.length > 0) {
        products = mockProducts.filter(p => {
          const matchTitle = keywords.some(k => p.title.toLowerCase().includes(k.toLowerCase()));
          const matchDesc = p.description ? keywords.some(k => p.description.toLowerCase().includes(k.toLowerCase())) : false;
          const matchTags = p.tags ? keywords.some(k => p.tags.some(t => t.toLowerCase().includes(k.toLowerCase()))) : false;
          return matchTitle || matchDesc || matchTags;
        }).slice(0, 3);
      }

      // 2. If no products matched, use featured/trending products as smart fallback recommendations
      if (products.length === 0) {
        isFallbackSearch = true;
        products = mockProducts.filter(p => p.isFeatured || p.isTrending).slice(0, 3);
        if (products.length === 0) products = mockProducts.slice(0, 3);
      }
    } else {
      // --- ONLINE DATABASE MODE ---
      if (keywords.length > 0) {
        // Try strict keyword matching in MongoDB
        products = await Product.find({
          isActive: true,
          $or: [
            { title: { $regex: keywords.join("|"), $options: "i" } },
            { tags: { $in: keywords } },
            { description: { $regex: keywords.join("|"), $options: "i" } }
          ]
        }).limit(3);
      }

      // If no products matched, fetch featured/trending as smart fallback recommendations
      if (products.length === 0) {
        isFallbackSearch = true;
        products = await Product.find({ 
          isActive: true, 
          $or: [{ isFeatured: true }, { isTrending: true }] 
        }).limit(3);
        
        if (products.length === 0) {
          products = await Product.find({ isActive: true }).limit(3);
        }
      }
    }

    // Build context string for Claude
    const productContext = products.length
      ? products.map(p =>
          `- ${p.title} | $${p.price_usd} | Rating: ${p.rating || 4.5}/5`
        ).join("\n")
      : "No matching products found in catalog.";

    let replyText = "";

    // Call Claude AI API if Key exists, else fallback gracefully
    if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your_key_here') {
      try {
        const Anthropic = require("@anthropic-ai/sdk");
        const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

        const response = await client.messages.create({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 300,
          system: `You are a friendly Amazon shopping assistant for an affiliate store called "Fashion Finds Hub". Keep replies to 2-3 sentences. Be helpful and enthusiastic. Only mention products from the context provided. Never invent product names or prices. End with a brief encouragement to buy.`,
          messages: [{
            role: "user",
            content: `Customer question: "${message}"
            
Available products in our store:
${productContext}`
          }]
        });

        replyText = response.content[0].text;
      } catch (aiError) {
        console.error('Claude API Error, falling back:', aiError);
        // Fallback if Claude call fails
        if (isFallbackSearch) {
          replyText = `Welcome to Fashion Finds Hub! I couldn't find items matching your exact words, but I've gathered some of our absolute best-selling and highest-rated featured deals below!`;
        } else {
          replyText = `I found some excellent choices matching your request! Take a look at the "${products[0].title}" listed for just $${products[0].price_usd}. Click "Buy →" to grab yours!`;
        }
      }
    } else {
      // Mock Local AI Mode (Ideal for instant testing without Claude key)
      const cleanMsg = message.toLowerCase();
      const isGeneralQuery = isFallbackSearch || 
                             cleanMsg.includes('best') || 
                             cleanMsg.includes('recommend') || 
                             cleanMsg.includes('help') || 
                             cleanMsg.includes('hello') || 
                             cleanMsg.includes('hi') ||
                             cleanMsg.includes('what do you have') ||
                             cleanMsg.includes('popular');

      if (isGeneralQuery) {
        replyText = `Welcome to Fashion Finds Hub! I've rounded up some of our absolute best-selling, highest-rated featured deals and trending products for you. Check out these hot items in our catalog below!`;
      } else if (products.length > 0) {
        replyText = `Hello! I would highly recommend the "${products[0].title}" which is currently priced at $${products[0].price_usd}. It is a highly-rated, premium recommendation. Click "Buy →" to explore it on Amazon!`;
      } else {
        replyText = `Welcome to Fashion Finds Hub! I couldn't find items specifically matching your query in our catalog right now. Feel free to browse our Products tab to view all trending items!`;
      }
    }

    // Increment click tracking
    if (products.length > 0) {
      if (mongoose.connection.readyState !== 1) {
        products.forEach(p => { p.clickCount = (p.clickCount || 0) + 1; });
      } else {
        await Product.updateMany(
          { _id: { $in: products.map(p => p._id) } },
          { $inc: { clickCount: 1 } }
        );
      }
    }

    res.json({
      reply: replyText,
      products: products
    });

  } catch (error) {
    console.error('Chatbot Route Error:', error);
    res.status(500).json({ 
      reply: "Sorry, I am having trouble right now. Please try again!" 
    });
  }
});

module.exports = router;
