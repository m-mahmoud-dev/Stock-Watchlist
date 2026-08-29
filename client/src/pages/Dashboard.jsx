import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { searchStocks, getWatchlist, addToWatchlist, removeFromWatchlist } from '../services/api';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

function SkeletonCard() {
  return (
    <div className="card skeleton-card">
      <div className="skeleton-row">
        <div>
          <div className="skeleton skeleton-title"></div>
          <div className="skeleton skeleton-text" style={{ width: '40%' }}></div>
        </div>
        <div className="skeleton" style={{ width: '60px', height: '28px' }}></div>
      </div>
      <div className="skeleton skeleton-price"></div>
      <div className="skeleton skeleton-change"></div>
      <div className="skeleton" style={{ width: '100%', height: '36px', marginTop: '8px' }}></div>
    </div>
  );
}

function WatchlistSkeleton() {
  return (
    <div className="watchlist-grid">
      {[...Array(4)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchError, setSearchError] = useState(null);
  const abortControllerRef = useRef(null);

  const debouncedQuery = useDebounce(searchQuery, 300);

  const fetchWatchlist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWatchlist();
      setWatchlist(data);
    } catch (err) {
      setError(err.message || 'Failed to load watchlist');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setSearchResults([]);
      setSearchError(null);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const performSearch = async () => {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const data = await searchStocks(debouncedQuery);
        if (!abortControllerRef.current.signal.aborted) {
          setSearchResults(data);
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !abortControllerRef.current.signal.aborted) {
          setSearchError(err.message || 'Search failed');
        }
      } finally {
        if (!abortControllerRef.current.signal.aborted) {
          setSearchLoading(false);
        }
      }
    };

    performSearch();
  }, [debouncedQuery]);

  const handleAddToWatchlist = async (symbol) => {
    try {
      await addToWatchlist(symbol);
      await fetchWatchlist();
      setSearchResults([]);
      setSearchQuery('');
    } catch (err) {
      setError(err.message || 'Failed to add to watchlist');
    }
  };

  const handleRemoveFromWatchlist = async (symbol) => {
    try {
      await removeFromWatchlist(symbol);
      await fetchWatchlist();
    } catch (err) {
      setError(err.message || 'Failed to remove from watchlist');
    }
  };

  const isInWatchlist = (symbol) => watchlist.some((stock) => stock.symbol === symbol);

  return (
    <div className="dashboard">
      {error && <div className="error" onClick={() => setError(null)}>{error}</div>}

      <h2 className="page-title">Dashboard</h2>

      <section className="search-section">
        <form className="search-form" onSubmit={(e) => e.preventDefault()}>
          <input
            type="text"
            className="input"
            placeholder="Search by symbol or company name (e.g., AAPL, Apple)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={searchLoading}
            autoFocus
          />
          {searchLoading && <span className="search-spinner" aria-hidden="true">⟳</span>}
        </form>

        {searchError && (
          <div className="error" style={{ marginTop: '12px' }}>{searchError}</div>
        )}

        {searchResults.length > 0 && (
          <div className="search-results" style={{ marginTop: '16px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '12px' }}>Search Results</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {searchResults.map((stock) => (
                <div
                  key={stock.symbol}
                  className="card"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                  }}
                >
                  <div>
<div className="stock-symbol">{stock.symbol}</div>
                    <div className="stock-name">{stock.name}</div>
                    {stock.exchange && (
                      <div className="stock-meta">
                        {stock.exchange} · {stock.type || 'Equity'}
                      </div>
                    )}
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleAddToWatchlist(stock.symbol)}
                    disabled={isInWatchlist(stock.symbol)}
                    style={{ padding: '8px 16px' }}
                  >
                    {isInWatchlist(stock.symbol) ? 'Added' : 'Add'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {debouncedQuery && searchResults.length === 0 && !searchLoading && !searchError && (
          <div className="card empty-state" style={{ marginTop: '16px' }}>
            <p>No results found for "{debouncedQuery}"</p>
          </div>
        )}
      </section>

      <section className="watchlist-section">
        <h3 className="page-title" style={{ fontSize: '1.25rem' }}>My Watchlist</h3>
        {loading ? (
          <WatchlistSkeleton />
        ) : watchlist.length === 0 ? (
          <div className="card empty-state">
            <p>Your watchlist is empty</p>
            <p style={{ fontSize: '0.875rem', marginTop: '8px' }}>
              Search for stocks above to get started
            </p>
          </div>
        ) : (
          <div className="watchlist-grid">
            {watchlist.map((stock) => (
              <div key={stock.symbol} className="card stock-card">
                <div className="stock-card-header">
                  <div>
                    <div className="stock-symbol">{stock.symbol}</div>
                    <div className="stock-name">{stock.name}</div>
                  </div>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleRemoveFromWatchlist(stock.symbol)}
                    style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                  >
                    Remove
                  </button>
                </div>
                <div className="stock-price">${stock.price?.toFixed(2) || 'N/A'}</div>
                <div className="stock-change">
                  <span className={`change-value ${stock.change >= 0 ? 'positive' : 'negative'}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)}%
                  </span>
                </div>
                <div className="stock-actions">
                  <Link
                    to={`/stock/${stock.symbol}`}
                    className="btn btn-primary"
                    style={{
                      textAlign: 'center',
                      textDecoration: 'none',
                      color: 'white',
                    }}
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;