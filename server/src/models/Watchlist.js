import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    default: null,
  },
  change: {
    type: Number,
    default: null,
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Watchlist', watchlistSchema);