# Stock Watchlist

A production-quality stock watchlist web application built with React, Node.js/Express, and MongoDB. Track your favorite stocks with real-time prices, search for new investments, and view detailed charts and company profiles.

![Stock Watchlist Dashboard](https://via.placeholder.com/800x450/1a1a2e/ffffff?text=Stock+Watchlist+Dashboard)

## Features

### V1 (Current)
- **Dashboard** — View your watchlist with real-time prices and daily changes
- **Stock Search** — Search by ticker symbol or company name (debounced, instant results)
- **Watchlist CRUD** — Add/remove stocks, duplicate prevention
- **Stock Details** — Full quote data, company profile, interactive 1-week price chart
- **Real-time Data** — Powered by Finnhub API (free tier: 60 calls/min)
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Loading/Error/Empty States** — Skeleton loaders, user-friendly messages

### Planned (Future)
- User authentication (JWT)
- Multiple watchlists
- Price alerts (email/push)
- Portfolio tracking
- Subscription/payment system

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router 6 |
| Styling | CSS (custom, no frameworks) |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose ODM) |
| External API | Finnhub |
| HTTP Client | Fetch API |
| Build Tool | Create React App |

## Project Structure

```
stock-watchlist/
├── client/                 # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/     # Reusable UI components (future)
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── StockDetails.jsx
│   │   ├── services/
│   │   │   └── api.js      # API client
│   │   ├── hooks/          # Custom hooks (future)
│   │   ├── App.jsx         # Routes
│   │   ├── index.js        # Entry point
│   │   ├── index.css       # Global styles
│   │   └── App.css         # Component styles
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── watchlistController.js
│   │   │   └── stocksController.js
│   │   ├── routes/
│   │   │   ├── watchlist.js
│   │   │   └── stocks.js
│   │   ├── models/
│   │   │   └── Watchlist.js
│   │   ├── services/
│   │   │   └── stockService.js  # Finnhub integration
│   │   ├── middleware/     # (future)
│   │   └── server.js       # Entry point
│   ├── package.json
│   └── .env.example
├── package.json            # Root scripts
└── .gitignore
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Finnhub API key (free at [finnhub.io](https://finnhub.io/register))

### 1. Clone & Install
```bash
git clone https://github.com/m-mahmoud-dev/Stock-Watchlist.git
cd Stock-Watchlist
npm run install:all
```

### 2. Configure Environment
```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stock-watchlist
# Or for Atlas:
# MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/stock-watchlist?retryWrites=true&w=majority

STOCK_API_KEY=your_finnhub_api_key_here
STOCK_API_URL=https://finnhub.io/api/v1
```

### 3. Start Development
```bash
# From root directory
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

## API Endpoints

### Stocks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stocks/search?q=query` | Search stocks by symbol/name |
| GET | `/api/stocks/:symbol` | Get full stock details (quote, profile, history) |

### Watchlist
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/watchlist` | Get all watchlist items with live quotes |
| POST | `/api/watchlist` | Add stock to watchlist |
| DELETE | `/api/watchlist/:symbol` | Remove stock from watchlist |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server + MongoDB status |

## Example API Responses

### GET `/api/stocks/search?q=Apple`
```json
[
  {
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "type": "Common Stock",
    "currency": "USD",
    "exchange": "NASDAQ"
  }
]
```

### GET `/api/stocks/AAPL`
```json
{
  "symbol": "AAPL",
  "name": "Apple Inc.",
  "price": 175.43,
  "change": 1.23,
  "high": 176.20,
  "low": 174.10,
  "open": 174.85,
  "previousClose": 174.20,
  "profile": {
    "marketCap": 2750000000000,
    "industry": "Technology",
    "ipo": "1980-12-12",
    "sharesOutstanding": 15500000000,
    "website": "https://www.apple.com"
  },
  "history": [
    { "timestamp": 1699900800, "open": 174.5, "high": 176.0, "low": 174.0, "close": 175.4, "volume": 50000000 }
  ]
}
```

### GET `/api/watchlist`
```json
[
  {
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "price": 175.43,
    "change": 1.23,
    "high": 176.20,
    "low": 174.10,
    "open": 174.85,
    "previousClose": 174.20,
    "addedAt": "2026-01-15T10:30:00.000Z"
  }
]
```

## Development

### Available Scripts
```bash
# From root
npm run dev              # Start client + server concurrently
npm run dev:client       # Start React dev server only
npm run dev:server       # Start Express with --watch
npm run build            # Build React for production
npm run start            # Start production server
npm run install:all      # Install all dependencies
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 5000) |
| `MONGODB_URI` | Yes* | MongoDB connection string |
| `STOCK_API_KEY` | Yes* | Finnhub API key |
| `STOCK_API_URL` | No | Finnhub base URL |

*Required for full functionality. App runs without them but returns mock/empty data.

## Production Build

```bash
# Build React app
npm run build

# Start production server
npm run start
```

The Express server serves the built React app from `client/build/`.

## Deployment

### Option 1: Single Server (VPS, Railway, Render)
1. Build: `npm run build`
2. Set production env vars
3. Run: `npm run start`

### Option 2: Split Deploy
- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Backend**: Railway, Render, Fly.io
- **Database**: MongoDB Atlas

Update `client/package.json` proxy or set `REACT_APP_API_URL` for production API URL.

## Key Implementation Details

### Debounced Search
```javascript
// 300ms debounce with request cancellation
const debouncedQuery = useDebounce(searchQuery, 300);
```

### Skeleton Loaders
CSS-only shimmer animation matching final layout:
```css
.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
```

### Price Chart
Canvas-based rendering with:
- Grid lines + price/time labels
- Gradient area fill
- Current price indicator dot
- High-DPI support

### MongoDB Model
```javascript
{
  symbol: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  price: Number,
  change: Number,
  addedAt: { type: Date, default: Date.now }
}
```

## Troubleshooting

### MongoDB Connection Failed
- Check `MONGODB_URI` in `.env`
- For Atlas: Whitelist IP `0.0.0.0/0` in Network Access
- Local: Ensure `mongod` is running

### Finnhub API Errors
- Verify `STOCK_API_KEY` is correct
- Free tier: 60 calls/minute, 60 calls/day for some endpoints
- Check console for rate limit warnings

### CORS Issues
- Frontend proxy set to `http://localhost:5000` in `client/package.json`
- Backend uses `cors()` middleware

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

MIT License - feel free to use this project for learning or as a portfolio piece.

## Acknowledgments

- [Finnhub](https://finnhub.io) for free stock market API
- [MongoDB Atlas](https://mongodb.com/atlas) for free cloud database
- [Create React App](https://create-react-app.dev) for zero-config setup