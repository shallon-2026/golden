import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background:  '#141418',
            color:       '#F3E5AB',
            border:      '1px solid rgba(212,175,55,0.3)',
            fontFamily:  "'Montserrat', sans-serif",
            fontSize:    '13px',
            borderRadius:'12px',
            padding:     '12px 16px',
            maxWidth:    '90vw',
          },
          success: { iconTheme: { primary: '#D4AF37', secondary: '#0B0B0D' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#0B0B0D' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);