// ─────────────────────────────────────────────────────────────────
//  Smart Interview Coach — Application Entry Point
//  Renders the React root and applies the persisted theme class.
// ─────────────────────────────────────────────────────────────────

import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './assets/global.css';

// ── Apply persisted dark-mode preference before first paint ──
const savedTheme = localStorage.getItem('sic-theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
  document.documentElement.classList.add('dark');
}

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    {/* Global toast notifications — styled to match the design system */}
    <Toaster
      position="top-right"
      gutter={10}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--surface-raised)',
          color: 'var(--text-primary)',
          border: '1px solid var(--surface-border)',
          borderRadius: '12px',
          fontSize: '14px',
          fontFamily: "'DM Sans', sans-serif",
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          maxWidth: '400px',
        },
        success: {
          iconTheme: { primary: '#00d9a6', secondary: 'white' },
        },
        error: {
          iconTheme: { primary: '#f43f5e', secondary: 'white' },
        },
      }}
    />
    <App />
  </React.StrictMode>
);