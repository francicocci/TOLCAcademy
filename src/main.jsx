import React from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './styles/landing.css'; // extracted verbatim from legacy index.html <style>
import './styles/app.css'; // legacy app stylesheet, verbatim (5818 lines)
import App from './App.jsx';
import { registerPWA } from './pwa/registerPWA.js';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

registerPWA();
