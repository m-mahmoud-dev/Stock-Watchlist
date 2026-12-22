import fetch from 'node-fetch';

const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const API_KEY = process.env.STOCK_API_KEY;

if (!API_KEY || API_KEY === 'your_api_key_here') {
  console.warn('⚠ STOCK_API_KEY not set in server/.env - stock requests will fail');
}

async function finnhubRequest(endpoint, params = {}) {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    throw new Error('STOCK_API_KEY not configured');
  }

  const url = new URL(`${FINNHUB_BASE}${endpoint}`);
  url.searchParams.set('token', API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString());
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `API error: ${response.status}`);
  }

  return response.json();
}

export async function searchStocks(query) {
  try {
    const data = await finnhubRequest('/search', { q: query });
    return (data.result || []).map((stock) => ({
      symbol: stock.symbol,
      name: stock.description,
      type: stock.type,
      currency: stock.currency,
      exchange: stock.exchange,
    }));
  } catch (err) {
    console.error('searchStocks error:', err.message);
    throw err;
  }
}

export async function getStockQuote(symbol) {
  try {
    const data = await finnhubRequest('/quote', { symbol });
    return {
      symbol,
      price: data.c,
      change: data.dp,
      high: data.h,
      low: data.l,
      open: data.o,
      previousClose: data.pc,
      timestamp: data.t,
    };
  } catch (err) {
    console.error('getStockQuote error:', err.message);
    throw err;
  }
}

export async function getStockProfile(symbol) {
  try {
    const data = await finnhubRequest('/stock/profile2', { symbol });
    return {
      name: data.name,
      ticker: data.ticker,
      exchange: data.exchange,
      currency: data.currency,
      ipo: data.ipo,
      marketCap: data.marketCapitalization,
      sharesOutstanding: data.shareOutstanding,
      logo: data.logo,
      phone: data.phone,
      website: data.weburl,
      industry: data.finnhubIndustry,
    };
  } catch (err) {
    console.error('getStockProfile error:', err.message);
    throw err;
  }
}

export async function getStockHistory(symbol, resolution = 'D', from, to) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const weekAgo = now - 7 * 24 * 60 * 60;
    
    const data = await finnhubRequest('/stock/candle', {
      symbol,
      resolution,
      from: from || weekAgo,
      to: to || now,
    });

    if (data.s === 'no_data') return [];

    return data.c.map((close, i) => ({
      timestamp: data.t[i],
      open: data.o[i],
      high: data.h[i],
      low: data.l[i],
      close: data.c[i],
      volume: data.v[i],
    }));
  } catch (err) {
    console.error('getStockHistory error:', err.message);
    throw err;
  }
}

export async function getFullStockDetails(symbol) {
  const [quote, profile, history] = await Promise.allSettled([
    getStockQuote(symbol),
    getStockProfile(symbol),
    getStockHistory(symbol),
  ]);

  return {
    symbol: symbol.toUpperCase(),
    name: profile.status === 'fulfilled' ? profile.value.name : symbol.toUpperCase(),
    price: quote.status === 'fulfilled' ? quote.value.price : null,
    change: quote.status === 'fulfilled' ? quote.value.change : null,
    high: quote.status === 'fulfilled' ? quote.value.high : null,
    low: quote.status === 'fulfilled' ? quote.value.low : null,
    open: quote.status === 'fulfilled' ? quote.value.open : null,
    previousClose: quote.status === 'fulfilled' ? quote.value.previousClose : null,
    profile: profile.status === 'fulfilled' ? profile.value : null,
    history: history.status === 'fulfilled' ? history.value : [],
  };
}