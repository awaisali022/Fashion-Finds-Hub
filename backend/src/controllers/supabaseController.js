const supabase = require('../config/supabase');
const Product = require('../models/Product');

exports.testConnection = async (req, res, next) => {
  try {
    if (!supabase) {
      return res.status(500).json({
        success: false,
        message: 'Supabase client is not initialized. Please configure SUPABASE_URL and SUPABASE_ANON_KEY.'
      });
    }

    // Try a simple metadata query to verify connection
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Supabase connection failed',
        error: error.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Supabase client connected successfully!',
      sessionActive: !!data.session
    });
  } catch (error) {
    next(error);
  }
};

exports.syncProductsToSupabase = async (req, res, next) => {
  try {
    if (!supabase) {
      return res.status(500).json({
        success: false,
        message: 'Supabase client not initialized.'
      });
    }

    // Fetch all products from MongoDB
    const products = await Product.find().populate('category', 'name slug');

    // Prepare payload for Supabase insertion (assuming a 'products' table exists in Supabase)
    const supabasePayload = products.map(prod => ({
      mongodb_id: prod._id.toString(),
      title: prod.title,
      slug: prod.slug,
      price_usd: prod.price_usd,
      amazon_url: prod.amazon_url,
      rating: prod.rating,
      click_count: prod.clickCount,
      is_featured: prod.isFeatured,
      is_trending: prod.isTrending
    }));

    // Perform upsert to Supabase 'products' table
    const { data, error } = await supabase
      .from('products')
      .upsert(supabasePayload, { onConflict: 'mongodb_id' })
      .select();

    if (error) {
      // If table doesn't exist yet, we capture that specifically so it's informative
      if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
        return res.status(400).json({
          success: false,
          message: "Sync failed: The 'products' table does not exist in Supabase yet. Please create a 'products' table with a 'mongodb_id' primary key or unique index to use sync features.",
          error: error.message
        });
      }
      return res.status(400).json({ success: false, error: error.message });
    }

    res.status(200).json({
      success: true,
      message: `${products.length} products processed for syncing to Supabase.`,
      data
    });
  } catch (error) {
    next(error);
  }
};
