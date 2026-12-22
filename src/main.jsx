import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/landing.css'; // extracted verbatim from legacy index.html <style>
import App from './App.jsx';
import { registerPWA } from './pwa/registerPWA.js';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

registerPWA();
