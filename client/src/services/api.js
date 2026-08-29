const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  return response.json();
}

export async function searchStocks(query) {
  return request(`/stocks/search?q=${encodeURIComponent(query)}`);
}

export async function getStockDetails(symbol) {
  return request(`/stocks/${symbol}`);
}

export async function getWatchlist() {
  return request('/watchlist');
}

export async function addToWatchlist(symbol) {
  return request('/watchlist', {
    method: 'POST',
    body: JSON.stringify({ symbol }),
  });
}

export async function removeFromWatchlist(symbol) {
  return request(`/watchlist/${symbol}`, {
    method: 'DELETE',
  });
}