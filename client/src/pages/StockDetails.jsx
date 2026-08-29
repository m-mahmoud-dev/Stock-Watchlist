import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getStockDetails } from '../services/api';

function StockDetails() {
  const { symbol } = useParams();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStock = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getStockDetails(symbol);
        setStock(data);
      } catch (err) {
        setError(err.message || 'Failed to load stock details');
      } finally {
        setLoading(false);
      }
    };
    fetchStock();
  }, [symbol]);

  if (loading) return <StockDetailsSkeleton />;
  if (error) return <div className="error">{error}</div>;
  if (!stock) return <div className="error">Stock not found</div>;

  return (
    <div className="details-page">
      <Link to="/" className="btn btn-primary" style={{ marginBottom: '24px' }}>
        ← Back to Dashboard
      </Link>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="details-header">
          <div>
            <h2 className="details-title">{stock.symbol}</h2>
            <div className="details-subtitle">{stock.name}</div>
            {stock.profile?.exchange && (
              <div style={{ fontSize: '0.875rem', color: '#999', marginTop: '4px' }}>
                {stock.profile.exchange} · {stock.profile.currency || 'USD'}
              </div>
            )}
          </div>
          <div className="details-price">
            <div className="details-price-value">${stock.price?.toFixed(2) || 'N/A'}</div>
            <div className="details-price-change">
              <span className={stock.change >= 0 ? 'positive' : 'negative'}>
                {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)}%
              </span>
              {stock.previousClose && (
                <span style={{ fontSize: '0.875rem', color: '#666', fontWeight: 400 }}>
                  Prev: ${stock.previousClose.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #eee' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>Open</div>
            <div style={{ fontWeight: 600 }}>${stock.open?.toFixed(2) || 'N/A'}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>High</div>
            <div style={{ fontWeight: 600 }}>${stock.high?.toFixed(2) || 'N/A'}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>Low</div>
            <div style={{ fontWeight: 600 }}>${stock.low?.toFixed(2) || 'N/A'}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>Prev Close</div>
            <div style={{ fontWeight: 600 }}>${stock.previousClose?.toFixed(2) || 'N/A'}</div>
          </div>
        </div>
      </div>

      {stock.profile && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Company Profile</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {stock.profile.marketCap && (
              <div>
                <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>Market Cap</div>
                <div style={{ fontWeight: 600 }}>${formatMarketCap(stock.profile.marketCap)}</div>
              </div>
            )}
            {stock.profile.industry && (
              <div>
                <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>Industry</div>
                <div style={{ fontWeight: 600 }}>{stock.profile.industry}</div>
              </div>
            )}
            {stock.profile.ipo && (
              <div>
                <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>IPO Date</div>
                <div style={{ fontWeight: 600 }}>{stock.profile.ipo}</div>
              </div>
            )}
            {stock.profile.sharesOutstanding && (
              <div>
                <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>Shares Outstanding</div>
                <div style={{ fontWeight: 600 }}>{formatNumber(stock.profile.sharesOutstanding)}</div>
              </div>
            )}
            {stock.profile.website && (
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase' }}>Website</div>
                <a href={stock.profile.website} target="_blank" rel="noopener noreferrer" style={{ color: '#1a1a2e', textDecoration: 'none' }}>
                  {stock.profile.website}
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Price Chart (1 Week)</h3>
        <div className="chart-container">
          {stock.history && stock.history.length > 0 ? (
            <PriceChart data={stock.history} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#999' }}>
              Historical data not available
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StockDetailsSkeleton() {
  return (
    <div className="details-page">
      <div className="card skeleton-card" style={{ marginBottom: '24px' }}>
        <div className="details-header">
          <div>
            <div className="skeleton skeleton-title" style={{ width: '80px' }}></div>
            <div className="skeleton skeleton-text" style={{ width: '200px', marginTop: '8px' }}></div>
          </div>
          <div className="details-price">
            <div className="skeleton skeleton-price" style={{ height: '3rem', width: '100px' }}></div>
            <div className="skeleton skeleton-change" style={{ marginTop: '8px' }}></div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginTop: '24px' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i}>
              <div className="skeleton skeleton-text" style={{ width: '50px', marginBottom: '8px' }}></div>
              <div className="skeleton skeleton-text" style={{ width: '80px' }}></div>
            </div>
          ))}
        </div>
      </div>

      <div className="card skeleton-card" style={{ marginBottom: '24px' }}>
        <div className="skeleton skeleton-text" style={{ width: '120px', marginBottom: '16px' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i}>
              <div className="skeleton skeleton-text" style={{ width: '80px', marginBottom: '8px' }}></div>
              <div className="skeleton skeleton-text" style={{ width: '120px' }}></div>
            </div>
          ))}
        </div>
      </div>

      <div className="card skeleton-card">
        <div className="skeleton skeleton-text" style={{ width: '150px', marginBottom: '16px' }}></div>
        <div className="skeleton" style={{ width: '100%', height: '300px' }}></div>
      </div>
    </div>
  );
}

function formatMarketCap(cap) {
  if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)}T`;
  if (cap >= 1e9) return `$${(cap / 1e9).toFixed(2)}B`;
  if (cap >= 1e6) return `$${(cap / 1e6).toFixed(2)}M`;
  return `$${cap.toLocaleString()}`;
}

function formatNumber(num) {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  return num.toLocaleString();
}

function PriceChart({ data }) {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    ctx.scale(dpr, dpr);

    const cssWidth = canvas.offsetWidth;
    const cssHeight = canvas.offsetHeight;
    const padding = 50;

    if (data.length < 2) return;

    const prices = data.map((d) => d.close);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    ctx.clearRect(0, 0, cssWidth, cssHeight);

    // Draw grid lines
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    const gridLines = 4;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding + (i / gridLines) * (cssHeight - 2 * padding);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(cssWidth - padding, y);
      ctx.stroke();

      // Price labels
      const price = maxPrice - (i / gridLines) * priceRange;
      ctx.fillStyle = '#999';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(price.toFixed(2), padding - 8, y + 4);
    }

    // Vertical grid lines (time)
    const timeLines = 5;
    for (let i = 0; i <= timeLines; i++) {
      const x = padding + (i / timeLines) * (cssWidth - 2 * padding);
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, cssHeight - padding);
      ctx.stroke();

      // Date labels
      if (data.length > 0) {
        const idx = Math.floor((i / timeLines) * (data.length - 1));
        const date = new Date(data[idx].timestamp * 1000);
        ctx.fillStyle = '#999';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), x, cssHeight - padding + 20);
      }
    }

    // Draw price line
    ctx.beginPath();
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    data.forEach((point, i) => {
      const x = padding + (i / (data.length - 1)) * (cssWidth - 2 * padding);
      const y = cssHeight - padding - ((point.close - minPrice) / priceRange) * (cssHeight - 2 * padding);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Fill area under line
    ctx.lineTo(cssWidth - padding, cssHeight - padding);
    ctx.lineTo(padding, cssHeight - padding);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, padding, 0, cssHeight - padding);
    gradient.addColorStop(0, 'rgba(26, 26, 46, 0.1)');
    gradient.addColorStop(1, 'rgba(26, 26, 46, 0.02)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw current price dot
    const lastPoint = data[data.length - 1];
    const lastX = padding + (data.length - 1) / (data.length - 1) * (cssWidth - 2 * padding);
    const lastY = cssHeight - padding - ((lastPoint.close - minPrice) / priceRange) * (cssHeight - 2 * padding);
    
    ctx.beginPath();
    ctx.arc(lastX, lastY, 5, 0, Math.PI * 2);
    ctx.fillStyle = lastPoint.close >= data[0].close ? '#27ae60' : '#e74c3c';
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [data]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />;
}

export default StockDetails;