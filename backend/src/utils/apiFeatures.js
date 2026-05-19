class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
    excludedFields.forEach(el => delete queryObj[el]);

    // Handle minPrice and maxPrice specifically for product filtering
    if (queryObj.minPrice || queryObj.maxPrice) {
      queryObj.price_usd = {};
      if (queryObj.minPrice) {
        queryObj.price_usd.$gte = Number(queryObj.minPrice);
        delete queryObj.minPrice;
      }
      if (queryObj.maxPrice) {
        queryObj.price_usd.$lte = Number(queryObj.maxPrice);
        delete queryObj.maxPrice;
      }
    }

    if (queryObj.rating) {
      queryObj.rating = { $gte: Number(queryObj.rating) };
    }

    // Advanced filtering for operators like gte, gt, lte, lt
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      let sortBy = this.queryString.sort;
      if (sortBy === 'price_asc') sortBy = 'price_usd';
      else if (sortBy === 'price_desc') sortBy = '-price_usd';
      else if (sortBy === 'newest') sortBy = '-createdAt';
      else sortBy = sortBy.split(',').join(' ');
      
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  paginate() {
    const page = this.queryString.page * 1 || 1;
    const limit = this.queryString.limit * 1 || 12;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    return this;
  }

  search() {
    if (this.queryString.search) {
      this.query = this.query.find({
        $text: { $search: this.queryString.search }
      });
    }
    return this;
  }
}

module.exports = APIFeatures;
