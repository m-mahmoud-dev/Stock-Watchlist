import {
  searchStocks as searchStocksService,
  getFullStockDetails,
} from '../services/stockService.js';

export async function searchStocks(req, res) {
  const { q } = req.query;
  if (!q || typeof q !== 'string') {
    return res.status(400).json({ message: 'Query parameter required' });
  }

  const query = q.trim();
  if (!query) {
    return res.status(400).json({ message: 'Query parameter required' });
  }

  try {
    const results = await searchStocksService(query);
    res.json(results);
  } catch (err) {
    if (err.message.includes('STOCK_API_KEY')) {
      return res.status(503).json({ 
        message: 'Stock API not configured. Set STOCK_API_KEY in server/.env' 
      });
    }
    console.error('searchStocks error:', err);
    res.status(500).json({ message: 'Search failed' });
  }
}

export async function getStockDetails(req, res) {
  const { symbol } = req.params;
  if (!symbol) {
    return res.status(400).json({ message: 'Symbol is required' });
  }

  try {
    const stock = await getFullStockDetails(symbol.toUpperCase());
    res.json(stock);
  } catch (err) {
    if (err.message.includes('STOCK_API_KEY')) {
      return res.status(503).json({ 
        message: 'Stock API not configured. Set STOCK_API_KEY in server/.env' 
      });
    }
    console.error('getStockDetails error:', err);
    res.status(500).json({ message: 'Failed to fetch stock details' });
  }
}