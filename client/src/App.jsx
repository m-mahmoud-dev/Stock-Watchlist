import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import StockDetails from './pages/StockDetails';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <header className="header">
          <div className="container header-content">
            <h1 className="logo">Stock Watchlist</h1>
          </div>
        </header>
        <main className="main container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/stock/:symbol" element={<StockDetails />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;