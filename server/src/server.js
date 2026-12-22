// Must stay first: modules imported below read process.env while they load.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import watchlistRoutes from './routes/watchlist.js';
import stocksRoutes from './routes/stocks.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/watchlist', watchlistRoutes);
app.use('/api/stocks', stocksRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' 
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/stock-watchlist';

let isMongoConnected = false;

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    isMongoConnected = true;
    console.log('✓ Connected to MongoDB');
  })
  .catch((err) => {
    console.warn('⚠ MongoDB connection failed:', err.message);
    console.warn('  Set MONGODB_URI in server/.env to use MongoDB Atlas');
    console.warn('  Or install MongoDB locally: https://www.mongodb.com/try/download/community');
  });

mongoose.connection.on('connected', () => {
  isMongoConnected = true;
  console.log('✓ MongoDB reconnected');
});

mongoose.connection.on('disconnected', () => {
  isMongoConnected = false;
  console.warn('⚠ MongoDB disconnected');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  if (!isMongoConnected) {
    console.warn('  Running without MongoDB - watchlist features will not work');
  }
});

export { app, isMongoConnected };