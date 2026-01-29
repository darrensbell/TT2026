
import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/global.css';
import App from './App';
import { PortfolioProvider } from './context/PortfolioContext';

// --- CONSOLE NOISE FILTERING ---
const originalWarn = console.warn;
const originalError = console.error;
const shouldSuppress = (args: any[]) => {
  const msg = args.map(a => typeof a === 'string' ? a : '').join(' ');
  return msg.includes("chart should be greater than 0") || msg.includes("width(-1)") || msg.includes("defaultProps will be removed");
};
console.warn = (...args) => { if (!shouldSuppress(args)) originalWarn(...args); };
console.error = (...args) => { if (!shouldSuppress(args)) originalError(...args); };

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Could not find root element");

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <PortfolioProvider>
      <App />
    </PortfolioProvider>
  </React.StrictMode>
);
