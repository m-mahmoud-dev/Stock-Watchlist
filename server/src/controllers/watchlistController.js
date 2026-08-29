import Watchlist from '../models/Watchlist.js';
import { isMongoConnected } from '../server.js';
import { getStockQuote, getStockProfile } from '../services/stockService.js';

function checkMongo() {
  if (!isMongoConnected) {
    return { error: true, message: 'MongoDB not connected. Set MONGODB_URI in server/.env' };
  }
  return { error: false };
}

async function enrichWithQuotes(stocks) {
  if (!stocks.length) return [];

  try {
    const quotes = await Promise.allSettled(
      stocks.map((stock) => getStockQuote(stock.symbol))
    );

    return stocks.map((stock, index) => {
      const quoteResult = quotes[index];
      if (quoteResult.status === 'fulfilled' && quoteResult.value) {
        const quote = quoteResult.value;
        return {
          ...stock.toObject(),
          price: quote.price,
          change: quote.change,
          high: quote.high,
          low: quote.low,
          open: quote.open,
          previousClose: quote.previousClose,
        };
      }
      return stock.toObject();
    });
  } catch (err) {
    console.error('enrichWithQuotes error:', err);
    return stocks.map((s) => s.toObject());
  }
}

export async function getWatchlist(req, res) {
  const mongoCheck = checkMongo();
  if (mongoCheck.error) return res.status(503).json({ message: mongoCheck.message });

  try {
    const stocks = await Watchlist.find().sort({ addedAt: -1 });
    const enriched = await enrichWithQuotes(stocks);
    res.json(enriched);
  } catch (err) {
    console.error('getWatchlist error:', err);
    res.status(500).json({ message: 'Failed to fetch watchlist' });
  }
}

export async function addToWatchlist(req, res) {
  const mongoCheck = checkMongo();
  if (mongoCheck.error) return res.status(503).json({ message: mongoCheck.message });

  try {
    const { symbol } = req.body;
    if (!symbol || typeof symbol !== 'string') {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    const cleanSymbol = symbol.trim().toUpperCase();
    if (!cleanSymbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    const existing = await Watchlist.findOne({ symbol: cleanSymbol });
    if (existing) {
      return res.status(409).json({ message: 'Stock already in watchlist' });
    }

    let name = cleanSymbol;
    try {
      const profile = await getStockProfile(cleanSymbol);
      if (profile.name) name = profile.name;
    } catch (err) {
      console.warn('Could not fetch profile for', cleanSymbol, err.message);
    }

    const stock = new Watchlist({
      symbol: cleanSymbol,
      name,
    });

    await stock.save();

    const quote = await getStockQuote(cleanSymbol).catch(() => null);
    const response = stock.toObject();
    if (quote) {
      response.price = quote.price;
      response.change = quote.change;
      response.high = quote.high;
      response.low = quote.low;
      response.open = quote.open;
      response.previousClose = quote.previousClose;
    }

    res.status(201).json(response);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Stock already in watchlist' });
    }
    console.error('addToWatchlist error:', err);
    res.status(500).json({ message: 'Failed to add to watchlist' });
  }
}

export async function removeFromWatchlist(req, res) {
  const mongoCheck = checkMongo();
  if (mongoCheck.error) return res.status(503).json({ message: mongoCheck.message });

  try {
    const { symbol } = req.params;
    if (!symbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    const result = await Watchlist.findOneAndDelete({ symbol: symbol.toUpperCase() });
    if (!result) {
      return res.status(404).json({ message: 'Stock not found in watchlist' });
    }
    res.json({ message: 'Removed from watchlist' });
  } catch (err) {
    console.error('removeFromWatchlist error:', err);
    res.status(500).json({ message: 'Failed to remove from watchlist' });
  }
}